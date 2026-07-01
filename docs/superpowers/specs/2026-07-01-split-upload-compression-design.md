# Split Upload And Compression Design

## Goal

Split upload entry points by media type. Sidebar shows `Upload Audio` and `Upload Video` instead of one combined upload menu. Each upload page only accepts its own media type. Compression config follows original file type automatically: video files show video compression fields, audio files show audio compression fields.

## Routes

- `/upload/audio` renders audio upload mode.
- `/upload/video` renders video upload mode.
- `/upload` redirects to `/upload/video` to avoid broken old links.
- Existing file detail and compression routes stay unchanged.

## Upload Page

`UploadPage` reads route mode from props. Audio mode accepts `mp3`, `wav`, `aac`, `ogg`, `m4a` and `audio/*`. Video mode accepts `mp4`, `mkv`, `avi`, `mov` and `video/*`. Validation uses mode-specific extension allowlists so audio cannot be selected on video upload and video cannot be selected on audio upload.

Upload success still navigates to `/files/:id`.

## Compression Page

`CompressionConfigPage` loads file detail by `id` before rendering the form. It uses `file.type` as media type and removes the manual video/audio selector. Video files render video format, codec, bitrate, resolution, fps, and audio bitrate fields. Audio files render audio format, codec, audio bitrate, sample rate, and channel fields.

Submit payload stays compatible with existing API shape. Fields sent depend on `file.type`.

## Navigation

Sidebar links become `Upload Video` and `Upload Audio`. Dashboard upload buttons can go to `/upload/video` as default because dashboard is generic.

## Testing

Run `npm run build`. Manually verify route labels, file accept behavior, and compression field visibility for audio and video file detail pages.
