#!/usr/bin/env python3
"""歌词校准器：把歌词起点吸附到人声能量的真实起音点。

顺序贪心匹配：按歌词顺序，在每句原始时间附近搜索最近的未使用人声起音点。
使用 RMS + voiced_prob 双信号检测起音，阈值更低以捕捉轻声/气声。

用法：
    python3 tools/calibrate_lyrics.py --song "走建國路回家但後座少为泥"
"""

from __future__ import annotations

import argparse
import json
import shutil
from pathlib import Path

import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent
MUSIC_DIR = REPO_ROOT / "music"
CACHE_DIR = Path(__file__).resolve().parent / ".cache"

SR = 22050
HOP = 512
FRAME_TIME = HOP / SR

SEARCH_WINDOW = 2.5
MAX_DEVIATION = 2.0
MIN_GAP = 0.25


def log(msg: str) -> None:
    print(f"[calibrate] {msg}", flush=True)


def detect_vocal_onsets(
    vocal_rms: np.ndarray,
    vocal_onset: np.ndarray,
    voiced_prob: np.ndarray,
    times: np.ndarray,
) -> list[float]:
    positive_rms = vocal_rms[vocal_rms > 0]
    rms_thresh = float(np.percentile(positive_rms, 25)) * 0.25 if positive_rms.size > 0 else 0.001

    positive_onset = vocal_onset[vocal_onset > 0]
    onset_thresh = float(np.percentile(positive_onset, 60)) if positive_onset.size > 0 else 1.0

    voice_thresh = 0.3

    log(f"RMS阈值: {rms_thresh:.6f}")
    log(f"Onset阈值: {onset_thresh:.6f}")
    log(f"Voiced阈值: {voice_thresh}")

    onsets: list[float] = []

    n = len(vocal_rms)
    for i in range(2, n):
        prev_active = (vocal_rms[i - 1] > rms_thresh) or (voiced_prob[i - 1] > voice_thresh)
        curr_active = (vocal_rms[i] > rms_thresh) or (voiced_prob[i] > voice_thresh)

        if curr_active and not prev_active:
            t = float(times[i])

            if onsets and t - onsets[-1] < MIN_GAP:
                continue

            onset_strength = float(vocal_onset[i])
            near_peak = False
            lo = max(0, i - 1)
            hi = min(n, i + 6)
            if np.max(vocal_rms[lo:hi]) > rms_thresh * 3.0:
                near_peak = True

            if onset_strength >= onset_thresh * 0.3 or near_peak or voiced_prob[i] > 0.6:
                onsets.append(t)

    log(f"检测到 {len(onsets)} 个人声起音点")
    for idx, t in enumerate(onsets[:25]):
        log(f"  起音 {idx+1}: {t:.2f}s")
    if len(onsets) > 25:
        log(f"  ... 共 {len(onsets)} 个")
    return onsets


def calibrate_lyrics(
    lyrics: list[dict],
    onsets: list[float],
    duration: float,
) -> list[dict]:
    if not onsets:
        return lyrics

    start_times: list[float] = []
    next_onset_idx = 0

    for i, line in enumerate(lyrics):
        orig_time = float(line["time"])

        lo_t = orig_time - SEARCH_WINDOW * 0.6
        hi_t = orig_time + SEARCH_WINDOW

        candidates = []
        for idx in range(next_onset_idx, len(onsets)):
            t = onsets[idx]
            if t < lo_t:
                next_onset_idx = idx + 1
                continue
            if t > hi_t:
                break
            dist = abs(t - orig_time)
            if dist <= MAX_DEVIATION:
                candidates.append((idx, t, dist))

        if candidates:
            candidates.sort(key=lambda x: x[2])
            best_idx, best_time, _ = candidates[0]
            next_onset_idx = best_idx + 1
            start_times.append(round(best_time, 2))
        else:
            start_times.append(round(orig_time, 2))

    for i in range(1, len(start_times)):
        gap = start_times[i] - start_times[i - 1]
        if gap < 0.5:
            orig_curr = float(lyrics[i]["time"])
            orig_prev = float(lyrics[i - 1]["time"])
            dev_curr = abs(start_times[i] - orig_curr)
            dev_prev = abs(start_times[i - 1] - orig_prev)
            if dev_curr > dev_prev:
                start_times[i] = round(orig_curr, 2)
            else:
                start_times[i - 1] = round(orig_prev, 2)

    for i in range(1, len(start_times)):
        if start_times[i] <= start_times[i - 1]:
            start_times[i] = round(start_times[i - 1] + 0.5, 2)

    calibrated = []
    for i, line in enumerate(lyrics):
        orig_time = float(line["time"])
        new_time = start_times[i]

        if i + 1 < len(lyrics):
            next_start = start_times[i + 1]
            gap = next_start - new_time
            if gap > 1.0:
                new_end = round(next_start - 0.1, 2)
            elif gap > 0.3:
                new_end = round(new_time + gap * 0.85, 2)
            else:
                new_end = round(new_time + max(0.3, gap * 0.85), 2)
        else:
            orig_end = float(line.get("end", orig_time + 4.0))
            new_end = round(min(duration - 0.5, new_time + (orig_end - orig_time)), 2)

        new_end = max(new_end, new_time + 0.3)
        if i + 1 < len(lyrics):
            new_end = min(new_end, round(start_times[i + 1] - 0.05, 2))

        item = {"time": new_time, "end": new_end, "text": line["text"]}
        calibrated.append(item)

        delta = new_time - orig_time
        if abs(delta) < 0.08:
            marker = "→"
        elif delta > 0:
            marker = "↑"
        else:
            marker = "↓"
        log(f"  {marker} {orig_time:6.1f} -> {new_time:6.2f} (end {new_end:6.2f}, Δ{delta:+5.2f}s) '{line['text'][:28]}'")

    return calibrated


def main() -> None:
    parser = argparse.ArgumentParser(description="基于人声能量校准歌词时间轴")
    parser.add_argument("--song", required=True, help="music/ 下的歌曲目录名")
    args = parser.parse_args()

    song_dir = MUSIC_DIR / args.song
    lyrics_path = song_dir / "lyrics.json"
    cache_path = CACHE_DIR / f"{args.song}.npz"

    if not lyrics_path.exists():
        raise SystemExit(f"缺少歌词文件: {lyrics_path}")
    if not cache_path.exists():
        raise SystemExit(f"缺少分析缓存，请先运行 build_chart.py: {cache_path}")

    log(f"加载缓存 {cache_path.name}")
    data = np.load(cache_path, allow_pickle=False)
    duration = float(data["duration"][0])
    vocal_rms = data["vocal_rms"]
    vocal_onset = data["vocal_onset"]
    voiced_prob = data["voiced_prob"]

    times = np.arange(len(vocal_rms)) * FRAME_TIME
    log(f"歌曲时长: {duration:.2f}s")

    onsets = detect_vocal_onsets(vocal_rms, vocal_onset, voiced_prob, times)

    lyrics_data = json.loads(lyrics_path.read_text(encoding="utf-8"))
    original_lines = lyrics_data.get("lines", [])
    log(f"原始歌词 {len(original_lines)} 句")

    calibrated_lines = calibrate_lyrics(original_lines, onsets, duration)

    output = {
        "source": "vocal-energy-snap",
        "note": "顺序贪心匹配，RMS+voiced_prob双信号起音检测",
        "lines": calibrated_lines,
    }

    backup_path = song_dir / "lyrics.manual.json"
    if not backup_path.exists():
        shutil.copy2(lyrics_path, backup_path)
        log(f"原始歌词已备份到 {backup_path.name}")

    lyrics_path.write_text(json.dumps(output, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    log(f"校准后歌词已写入 {lyrics_path}")


if __name__ == "__main__":
    main()
