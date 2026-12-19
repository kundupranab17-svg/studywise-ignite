# Completed demonstration video

[Open the Google Drive video](https://drive.google.com/file/d/1uI7GkV4W0rZYbVEO0uh_SOwASRLb7lZ-/view?usp=drivesdk). Sharing was verified as Anyone with the link / Viewer. The named file opened through an unauthenticated HTTP request and subsequently played in Chrome Incognito without login. The player displayed the 2:28 duration.

- Duration: **2 minutes 28 seconds** (148 seconds), below the 3-minute limit.
- Resolution: **1920 × 1080**, 30 frames per second.
- Container/codecs: MP4, H.264 video, AAC audio, with fast-start metadata for browser playback.
- Narration: supplied by the creator from ElevenLabs, using the Alex Wright — Clear and Cheerful voice. The supplied recording was preserved, with loudness normalization for the video.
- Visuals: an edited walkthrough of **actual captured app states**, combined with close-ups, explanatory title cards, and captions. It is not an uninterrupted real-time screen recording. The app-state captures use only fictional sample sessions in an isolated local demo workspace.
- Captions: generated from local transcription of the supplied narration, with product/tool spelling corrected against the approved script. Captions are burned into the video; an accompanying [SRT file](Studywise-demo.srt) and [narration transcript](Studywise-narration.txt) are also provided.
- No face camera, music, external stock imagery, or cloned personal voice was added by the video editor.

## Feature sequence

| Approximate time | Demonstration |
| --- | --- |
| 0:00–0:28 | Introduction, student problem, laptop/phone layouts, fictional data |
| 0:28–0:43 | Dashboard, chart, confidence, progress and rolling seven-day definition |
| 0:43–0:52 | Set a 13-hour goal and show the calculated seven-hour shortfall |
| 0:52–1:07 | Add Science, 60 minutes, confidence 4; show validation feedback |
| 1:07–1:19 | Three-day Science reminder, total becomes seven hours, reminder changes |
| 1:19–1:32 | Saved history, records after refresh, subject/date/topic filters |
| 1:32–1:45 | Edit to 30 minutes, delete confirmation, restored reminder |
| 1:45–2:16 | Implementation, AI/tool disclosure, date challenge, automated checks |
| 2:16–2:28 | Clearly labelled future ideas and closing |

## Verification

The master file’s duration, codecs, resolution and audio stream were checked with ffprobe. Rendered frames were inspected at feature milestones and with Video Understanding. The narration transcript was checked against the supplied script; no direct audio-listening review was available to the editor. Audio level and true peak were measured with FFmpeg (approximately −16.12 LUFS integrated, −1.02 dBTP after AAC encoding). Chrome Incognito playback was also verified without signing in. This review does not replace the creator’s final watch-through before submission.

All video-production tools are disclosed in the main README. The pinned transcription environment and its transitive packages are listed in [video-transcription-requirements.txt](video-transcription-requirements.txt).
