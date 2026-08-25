#!/usr/bin/env python3
"""离线歌曲分析器：把一首歌的人声 + 伴奏转成 Melody Miles / 旋律千里的关卡谱面。

用法：
    python3 tools/build_chart.py --song "夏天的风"
    python3 tools/build_chart.py --song "夏天的风" --force        # 忽略缓存重新分析
    python3 tools/build_chart.py --song "夏天的风" --difficulty hard

输出：
    charts/<歌名>.json           游戏直接消费的谱面，字段遵循 app.js 顶部的谱面约定
    charts/<歌名>.analysis.json  分析副产物（拍点、音高曲线、段落、候选事件统计）

设计原则（对应调研结论）：
1. 全部分析离线完成，运行时只负责播放同步与判定。
2. 伴奏负责拍点与段落，人声负责音高、音符与发声/静音。
3. 生成结果确定性可复现：同一份音频 + 同一版脚本 = 同一份谱面。

动作映射沿用游戏已有的六种障碍：
    jump   音高明显上行  -> 提高音调跳跃
    duck   音高明显下行  -> 降低音调俯身
    branch 音高下行(变体) -> 降低音调避开树枝
    deer   爆发性强起音  -> 短促爆发声冲散鹿群
    cow    长音          -> 持续发声让牛群让路
    owl    人声空白段    -> 保持安静通过猫头鹰
"""

from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path

import numpy as np

GENERATOR_VERSION = "build_chart.py@1.0.0"
SR = 22050
HOP = 512
REPO_ROOT = Path(__file__).resolve().parent.parent
MUSIC_DIR = REPO_ROOT / "music"
CHARTS_DIR = REPO_ROOT / "charts"
CACHE_DIR = Path(__file__).resolve().parent / ".cache"

# 歌名 -> 英文名，写进谱面的 titleEn
TITLE_EN = {
    "夏天的风": "Summer Wind",
    "棠梨煎雪": "Snow Pear Brew",
    "走建國路回家但後座少为泥": "Riding Home on Jianguo Road",
    "老人与海": "The Old Man and the Sea",
}

# 每个难度：最小事件间隔、最多保留的候选比例、允许的最大空档
DIFFICULTIES = {
    "easy": {"min_gap": 2.9, "keep": 0.6, "max_gap": 8.0},
    "normal": {"min_gap": 2.0, "keep": 0.85, "max_gap": 6.0},
    "hard": {"min_gap": 1.4, "keep": 1.0, "max_gap": 4.5},
}

# 候选事件的基础权重，越高越优先保留
TYPE_SCORE = {"owl": 1.0, "cow": 0.9, "deer": 0.75, "jump": 0.7, "duck": 0.6, "branch": 0.55}

INTRO_SAFE = 8.0      # 开头这段不放致死障碍，用来起跑
OUTRO_SAFE = 6.0      # 结尾这段留给收束和结算
SNAP_WINDOW = 0.14    # 吸附到拍点的最大偏移


def log(message: str) -> None:
    print(f"[build_chart] {message}", flush=True)


def file_sha1(path: Path) -> str:
    digest = hashlib.sha1()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1 << 20), b""):
            digest.update(chunk)
    return digest.hexdigest()


def ensure_librosa():
    try:
        import librosa  # noqa: F401
    except ImportError:
        log("未检测到 librosa，正在安装…")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "--quiet", "librosa"])
    import librosa
    return librosa


@dataclass
class Note:
    start: float
    end: float
    midi: float

    @property
    def duration(self) -> float:
        return self.end - self.start


@dataclass
class Candidate:
    time: float
    type: str
    reason: str
    score: float
    target_midi: float | None = None
    hold: float = 0.0
    meta: dict = field(default_factory=dict)


def analyze_audio(librosa, vocal_path: Path, inst_path: Path, cache_path: Path, force: bool):
    if cache_path.exists() and not force:
        log(f"复用缓存 {cache_path.name}")
        return np.load(cache_path, allow_pickle=False)

    log("加载音频…")
    vocal, _ = librosa.load(str(vocal_path), sr=SR, mono=True)
    inst, _ = librosa.load(str(inst_path), sr=SR, mono=True)

    log("分析伴奏节拍与能量…")
    inst_onset = librosa.onset.onset_strength(y=inst, sr=SR, hop_length=HOP)
    tempo, beat_frames = librosa.beat.beat_track(onset_envelope=inst_onset, sr=SR, hop_length=HOP)
    beats = librosa.frames_to_time(beat_frames, sr=SR, hop_length=HOP)
    inst_rms = librosa.feature.rms(y=inst, frame_length=2048, hop_length=HOP)[0]

    log("分析人声音高（pYIN，耗时较长）…")
    f0, voiced_flag, voiced_prob = librosa.pyin(
        vocal,
        fmin=float(librosa.note_to_hz("C2")),
        fmax=float(librosa.note_to_hz("C6")),
        sr=SR,
        frame_length=2048,
        hop_length=HOP,
    )
    vocal_rms = librosa.feature.rms(y=vocal, frame_length=2048, hop_length=HOP)[0]
    vocal_onset = librosa.onset.onset_strength(y=vocal, sr=SR, hop_length=HOP)

    cache_path.parent.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(
        cache_path,
        duration=np.array([len(vocal) / SR]),
        tempo=np.array([float(np.asarray(tempo).reshape(-1)[0])]),
        beats=beats,
        inst_rms=inst_rms,
        inst_onset=inst_onset,
        f0=np.nan_to_num(f0, nan=0.0),
        voiced_prob=np.nan_to_num(voiced_prob, nan=0.0),
        vocal_rms=vocal_rms,
        vocal_onset=vocal_onset,
    )
    log(f"分析结果已缓存到 {cache_path.name}")
    return np.load(cache_path, allow_pickle=False)


def median_filter(values: np.ndarray, size: int) -> np.ndarray:
    if size <= 1:
        return values
    pad = size // 2
    padded = np.pad(values, (pad, pad), mode="edge")
    windows = np.lib.stride_tricks.sliding_window_view(padded, size)
    return np.median(windows, axis=-1)


def build_notes(times: np.ndarray, midi: np.ndarray, voiced: np.ndarray) -> list[Note]:
    notes: list[Note] = []
    start_index = None
    reference = 0.0
    for index in range(len(times)):
        active = bool(voiced[index])
        value = float(midi[index])
        if active and start_index is None:
            start_index = index
            reference = value
            continue
        if start_index is None:
            continue
        # 音高偏离超过 1.2 个半音，或人声中断，都视为换一个音符
        if not active or abs(value - reference) > 1.2:
            segment = midi[start_index:index]
            if len(segment) >= 3:
                notes.append(Note(float(times[start_index]), float(times[index]), float(np.median(segment))))
            start_index = index if active else None
            reference = value if active else 0.0
        else:
            reference = reference * 0.7 + value * 0.3
    if start_index is not None and len(times) - start_index >= 3:
        segment = midi[start_index:]
        notes.append(Note(float(times[start_index]), float(times[-1]), float(np.median(segment))))
    return [note for note in notes if note.duration >= 0.12]


def find_silence_gaps(times: np.ndarray, voiced: np.ndarray, inst_rms: np.ndarray, min_len: float):
    gaps = []
    start = None
    inst_floor = float(np.percentile(inst_rms, 35))
    for index, active in enumerate(voiced):
        if not active and start is None:
            start = index
        elif active and start is not None:
            begin, finish = float(times[start]), float(times[index])
            if finish - begin >= min_len and float(np.mean(inst_rms[start:index])) > inst_floor:
                gaps.append((begin, finish))
            start = None
    if start is not None:
        begin, finish = float(times[start]), float(times[-1])
        if finish - begin >= min_len:
            gaps.append((begin, finish))
    return gaps


def build_sections(times: np.ndarray, inst_rms: np.ndarray, vocal_rms: np.ndarray, duration: float):
    """按 4 秒窗口的综合能量把歌曲切成若干段，每段给一个强度档位。"""
    window = 4.0
    edges = np.arange(0.0, duration, window)
    energies = []
    for start in edges:
        mask = (times >= start) & (times < start + window)
        if not np.any(mask):
            energies.append(0.0)
            continue
        energies.append(float(np.mean(inst_rms[mask]) * 0.55 + np.mean(vocal_rms[mask]) * 0.45))
    smooth = median_filter(np.array(energies), 3)
    positive = smooth[smooth > 0]
    quantiles = np.quantile(positive, [0.28, 0.55, 0.82]) if positive.size else np.array([0.0, 0.0, 0.0])

    def tier(value: float) -> int:
        return int(sum(value > threshold for threshold in quantiles))

    tiers = [tier(value) for value in smooth]
    sections = []
    current_tier = tiers[0]
    section_start = 0.0
    for index in range(1, len(tiers)):
        if tiers[index] == current_tier:
            continue
        end_time = float(edges[index])
        # 段落过短就并入当前段，避免画面频繁切换
        if end_time - section_start >= 12.0:
            sections.append({"start": round(section_start, 3), "end": round(end_time, 3), "tier": current_tier})
            section_start = end_time
            current_tier = tiers[index]
    sections.append({"start": round(section_start, 3), "end": round(duration, 3), "tier": current_tier})

    labels = ["缓冲段", "叙述段", "推进段", "高潮段"]
    for section in sections:
        section["label"] = labels[section["tier"]]
    return sections


def collect_candidates(notes: list[Note], times: np.ndarray, vocal_rms: np.ndarray,
                       vocal_onset: np.ndarray, silence_gaps, duration: float) -> list[Candidate]:
    candidates: list[Candidate] = []
    if not notes:
        return candidates

    def rms_at(moment: float) -> float:
        return float(np.interp(moment, times, vocal_rms))

    def onset_at(moment: float) -> float:
        return float(np.interp(moment, times, vocal_onset))

    loud_threshold = float(np.percentile(vocal_rms[vocal_rms > 0], 62)) if np.any(vocal_rms > 0) else 0.0
    onset_threshold = float(np.percentile(vocal_onset, 88))

    # 长音 -> 牛群（持续发声）
    for note in notes:
        if note.duration >= 0.95:
            candidates.append(Candidate(
                time=note.start + 0.25,
                type="cow",
                reason="sustained_note",
                score=TYPE_SCORE["cow"] + min(0.4, (note.duration - 0.95) * 0.25),
                target_midi=round(note.midi, 2),
                hold=round(min(3.0, note.duration - 0.2), 2),
            ))

    # 音程跳变 -> 跳跃 / 俯身 / 树枝
    branch_toggle = 0
    for previous, current in zip(notes, notes[1:]):
        if current.start - previous.end > 1.2:
            continue
        interval = current.midi - previous.midi
        if interval >= 1.8:
            candidates.append(Candidate(
                time=current.start,
                type="jump",
                reason="pitch_up",
                score=TYPE_SCORE["jump"] + min(0.3, (interval - 1.8) * 0.05),
                target_midi=round(current.midi, 2),
                meta={"interval": round(interval, 2)},
            ))
        elif interval <= -1.8:
            kind = "duck" if branch_toggle % 2 == 0 else "branch"
            branch_toggle += 1
            candidates.append(Candidate(
                time=current.start,
                type=kind,
                reason="pitch_down",
                score=TYPE_SCORE[kind] + min(0.3, (abs(interval) - 1.8) * 0.05),
                target_midi=round(current.midi, 2),
                meta={"interval": round(interval, 2)},
            ))

    # 强起音 + 高响度 -> 鹿群（爆发声）
    for note in notes:
        if note.duration > 1.1:
            continue
        if rms_at(note.start + 0.05) < loud_threshold:
            continue
        strength = onset_at(note.start)
        if strength < onset_threshold:
            continue
        candidates.append(Candidate(
            time=note.start,
            type="deer",
            reason="strong_onset",
            score=TYPE_SCORE["deer"] + min(0.3, strength / max(1e-6, onset_threshold) * 0.1),
            target_midi=round(note.midi, 2),
        ))

    # 人声空白 -> 猫头鹰（保持安静）
    for begin, finish in silence_gaps:
        center = begin + (finish - begin) * 0.45
        candidates.append(Candidate(
            time=center,
            type="owl",
            reason="vocal_rest",
            score=TYPE_SCORE["owl"] + min(0.3, (finish - begin - 2.2) * 0.08),
            hold=round(min(3.0, finish - begin), 2),
        ))

    return [c for c in candidates if INTRO_SAFE <= c.time <= duration - OUTRO_SAFE]


def snap_to_beats(moment: float, beats: np.ndarray) -> float:
    if beats.size == 0:
        return moment
    index = int(np.argmin(np.abs(beats - moment)))
    return float(beats[index]) if abs(beats[index] - moment) <= SNAP_WINDOW else moment


def select_events(candidates: list[Candidate], beats: np.ndarray, min_gap: float, keep: float):
    ranked = sorted(candidates, key=lambda c: (-c.score, c.time))
    limit = max(1, int(len(candidates) * keep)) if candidates else 0
    chosen: list[Candidate] = []
    for candidate in ranked:
        if len(chosen) >= limit:
            break
        moment = snap_to_beats(candidate.time, beats)
        span = max(min_gap, candidate.hold + 1.2)
        if any(abs(moment - other.time) < max(span, other.hold + 1.2) for other in chosen):
            continue
        chosen.append(Candidate(
            time=round(moment, 3),
            type=candidate.type,
            reason=candidate.reason,
            score=candidate.score,
            target_midi=candidate.target_midi,
            hold=candidate.hold,
            meta=candidate.meta,
        ))
    chosen.sort(key=lambda c: c.time)
    return chosen


def fill_gaps(events: list[Candidate], beats: np.ndarray, times: np.ndarray, midi: np.ndarray,
              voiced: np.ndarray, duration: float, min_gap: float, max_gap: float) -> list[Candidate]:
    """在过长的空档里按拍点补事件，避免出现几十秒无事发生的空跑。"""
    if beats.size == 0:
        return events

    def pitch_slope(moment: float) -> float:
        window = (times >= moment - 0.6) & (times <= moment + 0.6) & voiced
        if np.count_nonzero(window) < 4:
            return 0.0
        segment = midi[window]
        return float(segment[-1] - segment[0])

    def voiced_at(moment: float) -> bool:
        window = (times >= moment - 0.25) & (times <= moment + 0.25)
        return bool(np.any(voiced[window]))

    filled = list(events)
    boundaries = [INTRO_SAFE] + [event.time for event in events] + [duration - OUTRO_SAFE]
    toggle = 0
    for left, right in zip(boundaries, boundaries[1:]):
        if right - left <= max_gap:
            continue
        cursor = left + max_gap * 0.7
        while cursor < right - min_gap:
            usable = beats[(beats > cursor - 0.6) & (beats < cursor + 0.6)]
            moment = float(usable[0]) if usable.size else cursor
            if any(abs(moment - other.time) < max(min_gap, other.hold + 1.2) for other in filled):
                cursor += max_gap * 0.7
                continue
            if voiced_at(moment):
                slope = pitch_slope(moment)
                kind = "jump" if slope >= 0 else ("duck" if toggle % 2 == 0 else "branch")
            else:
                kind = "deer"
            toggle += 1
            filled.append(Candidate(
                time=round(moment, 3),
                type=kind,
                reason="beat_fill",
                score=0.4,
                target_midi=None,
            ))
            cursor = moment + max_gap * 0.7
    filled.sort(key=lambda c: c.time)
    return filled


def events_to_notes(events: list[Candidate], pitch_lookup, pitch_median: float) -> list[dict]:
    """把旋律类事件按绝对音区映射：高音跳跃，低音俯身 / 树枝。"""
    notes = []
    low_action_index = 0
    for event in events:
        pitch = event.target_midi
        if pitch is None:
            pitch = pitch_lookup(event.time)
        event_type = event.type
        if event_type in {"jump", "duck", "branch"}:
            if float(pitch or pitch_median) >= pitch_median:
                event_type = "jump"
            else:
                event_type = "duck" if low_action_index % 2 == 0 else "branch"
                low_action_index += 1
        note = {"time": round(event.time, 3), "type": event_type, "pitch": round(float(pitch or 0), 1)}
        if event.hold:
            note["hold"] = event.hold
        notes.append(note)
    return notes


def events_to_debug(events: list[Candidate]) -> list[dict]:
    return [
        {
            "time": event.time,
            "type": event.type,
            "reason": event.reason,
            "score": round(event.score, 3),
            **({"hold": event.hold} if event.hold else {}),
            **event.meta,
        }
        for event in events
    ]


def downsample_pitch(times: np.ndarray, midi: np.ndarray, voiced: np.ndarray, step: float = 0.1):
    grid = np.arange(0.0, float(times[-1]), step)
    out_midi = []
    out_voiced = []
    for moment in grid:
        mask = (times >= moment) & (times < moment + step)
        if not np.any(mask) or not np.any(voiced[mask]):
            out_midi.append(0.0)
            out_voiced.append(0)
        else:
            out_midi.append(round(float(np.median(midi[mask][voiced[mask]])), 2))
            out_voiced.append(1)
    return [round(float(x), 3) for x in grid], out_midi, out_voiced


def load_lyrics(song_dir: Path):
    """读取人工校对 / 对齐过的歌词；缺文件时返回空列表。"""
    lyrics_path = song_dir / "lyrics.json"
    if not lyrics_path.exists():
        return [], "none"
    data = json.loads(lyrics_path.read_text(encoding="utf-8"))
    lines = []
    for line in data.get("lines", []):
        text = str(line.get("text", "")).strip()
        if not text:
            continue
        item = {"time": round(float(line["time"]), 3), "text": text}
        if line.get("end") is not None:
            item["end"] = round(float(line["end"]), 3)
        lines.append(item)
    lines.sort(key=lambda item: item["time"])
    return lines, data.get("source", "manual")


def build(song: str, force: bool, difficulty: str = "normal") -> Path:
    librosa = ensure_librosa()
    song_dir = MUSIC_DIR / song
    vocal_path = song_dir / f"{song}_人声.wav"
    inst_path = song_dir / f"{song}_伴奏.wav"
    for path in (vocal_path, inst_path):
        if not path.exists():
            raise SystemExit(f"缺少音频文件：{path}")

    cache_path = CACHE_DIR / f"{song}.npz"
    data = analyze_audio(librosa, vocal_path, inst_path, cache_path, force)

    duration = float(data["duration"][0])
    tempo = float(data["tempo"][0])
    beats = data["beats"]
    f0 = data["f0"]
    voiced_prob = data["voiced_prob"]
    vocal_rms = data["vocal_rms"]
    vocal_onset = data["vocal_onset"]
    inst_rms = data["inst_rms"]

    times = librosa.frames_to_time(np.arange(len(f0)), sr=SR, hop_length=HOP)
    voiced = (voiced_prob > 0.5) & (f0 > 0)
    midi = np.zeros_like(f0)
    midi[f0 > 0] = 69 + 12 * np.log2(f0[f0 > 0] / 440.0)
    midi_smooth = median_filter(midi, 5)

    notes = build_notes(times, midi_smooth, voiced)
    log(f"提取音符 {len(notes)} 个")

    silence_gaps = find_silence_gaps(times, voiced, inst_rms, min_len=2.2)
    log(f"识别人声空白段 {len(silence_gaps)} 处")

    candidates = collect_candidates(notes, times, vocal_rms, vocal_onset, silence_gaps, duration)
    log(f"候选事件 {len(candidates)} 个")

    lyric_lines, lyric_source = load_lyrics(song_dir)

    sections = build_sections(times, inst_rms, vocal_rms, duration)
    pitch_times, pitch_midi, pitch_voiced = downsample_pitch(times, midi_smooth, voiced)

    voiced_midi = midi_smooth[voiced]
    vocal_range = {
        "low": round(float(np.percentile(voiced_midi, 10)), 2),
        "median": round(float(np.percentile(voiced_midi, 50)), 2),
        "high": round(float(np.percentile(voiced_midi, 90)), 2),
    }

    difficulty_events = {}
    for name, config in DIFFICULTIES.items():
        events = select_events(candidates, beats, config["min_gap"], config["keep"])
        events = fill_gaps(events, beats, times, midi_smooth, voiced, duration,
                           config["min_gap"], config["max_gap"])
        difficulty_events[name] = events
        gaps = [round(b.time - a.time, 2) for a, b in zip(events, events[1:])]
        log(f"{name}: {len(events)} 个事件，最大空档 {max(gaps) if gaps else 0.0} 秒")

    def pitch_lookup(moment: float) -> float:
        index = int(round(moment / 0.1))
        if 0 <= index < len(pitch_midi) and pitch_voiced[index]:
            return pitch_midi[index]
        return vocal_range["median"]

    CHARTS_DIR.mkdir(parents=True, exist_ok=True)
    main_notes = events_to_notes(difficulty_events[difficulty], pitch_lookup, vocal_range["median"])
    chart = {
        "title": song,
        "titleEn": TITLE_EN.get(song, song),
        "bpm": round(tempo, 1),
        "duration": round(duration, 3),
        "audio": {
            "vocal": f"music/{song}/{song}_人声.wav",
            "inst": f"music/{song}/{song}_伴奏.wav",
        },
        "difficulty": difficulty,
        "generator": GENERATOR_VERSION,
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "vocalRange": vocal_range,
        "sections": sections,
        "lyrics": lyric_lines,
        "lyricsSource": lyric_source,
        "notes": main_notes,
        "difficulties": {
            name: events_to_notes(events, pitch_lookup, vocal_range["median"])
            for name, events in difficulty_events.items()
        },
    }
    chart_path = CHARTS_DIR / f"{song}.json"
    chart_path.write_text(json.dumps(chart, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    log(f"谱面已写入 {chart_path}（{len(main_notes)} 个障碍，难度 {difficulty}）")

    analysis = {
        "generator": GENERATOR_VERSION,
        "generatedAt": chart["generatedAt"],
        "song": {
            "id": song,
            "duration": round(duration, 3),
            "tempoEstimate": round(tempo, 2),
            "audioHash": {
                "inst": file_sha1(inst_path)[:16],
                "vocal": file_sha1(vocal_path)[:16],
            },
        },
        "params": {
            "sampleRate": SR,
            "hopLength": HOP,
            "pitchTracker": "librosa.pyin",
            "introSafe": INTRO_SAFE,
            "outroSafe": OUTRO_SAFE,
            "difficulties": DIFFICULTIES,
        },
        "stats": {
            "noteCount": len(notes),
            "candidateCount": len(candidates),
            "silenceGaps": len(silence_gaps),
            "eventCount": {name: len(events) for name, events in difficulty_events.items()},
        },
        "vocalRange": vocal_range,
        "sections": sections,
        "beats": [round(float(b), 3) for b in beats],
        "pitchCurve": {"step": 0.1, "midi": pitch_midi, "voiced": pitch_voiced},
        "lyrics": {"source": lyric_source, "lines": lyric_lines},
        "events": {name: events_to_debug(events) for name, events in difficulty_events.items()},
    }
    analysis_path = CHARTS_DIR / f"{song}.analysis.json"
    analysis_path.write_text(json.dumps(analysis, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    log(f"分析副产物已写入 {analysis_path}")
    return chart_path


def main() -> None:
    parser = argparse.ArgumentParser(description="生成 Melody Miles / 旋律千里歌曲关卡谱面")
    parser.add_argument("--song", default="夏天的风", help="music/ 下的歌曲目录名")
    parser.add_argument("--difficulty", default="normal", choices=sorted(DIFFICULTIES), help="写入 notes 的难度")
    parser.add_argument("--force", action="store_true", help="忽略缓存重新分析音频")
    args = parser.parse_args()
    build(args.song, args.force, args.difficulty)


if __name__ == "__main__":
    main()
