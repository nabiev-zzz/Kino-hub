# KinoHub large-video upload capacity

## Supported source size
- Minimum required capacity: 5 GiB per movie.
- Application upload ceiling: 20 GiB per source file (MAX_VIDEO_UPLOAD_BYTES=21474836480).
- Upload transport: S3 Multipart Upload with 64 MiB parts. Individual parts can be retried without restarting the entire movie.
- API validates the expected total byte count and all part numbers/sizes before finalizing the object.
- The bucket must remain private. The API uses short-lived presigned URLs; S3 credentials are server-only.

## Supabase plan requirement
Supabase Free projects cap a file at 50 MB. A 5 GiB movie therefore requires a paid plan with a global file-size limit raised above 5 GiB. Current Supabase documentation lists up to 500 GB on Pro and Team. Set the global Storage file-size limit to at least 20 GiB and set the private bucket limit to 20 GiB. The app's 20 GiB setting cannot override a lower Supabase limit.

## Worker disk requirement
The worker downloads the source to temporary disk for FFmpeg and writes HLS renditions before uploading them. Use a persistent/mounted worker disk with at least 25 GB free for a 5 GiB source. The worker also checks that at least three times the source size is free, so 20 GiB source files require about 60 GiB free. Set VIDEO_WORK_DIR to the mounted disk path. Do not run large transcodes on a small ephemeral/free filesystem.

## Upload sequence
1. Admin creates a multipart upload session.
2. Admin requests a signed URL for each part and uploads each part directly to the private bucket.
3. Admin calls complete; API verifies the part list and total byte count, completes the S3 upload, checks object metadata, creates the MediaAsset and queues FFmpeg.
4. Worker downloads the source, generates HLS renditions and uploads them to private storage.

## Operational note
The upload API and worker are code paths only until their Render services, Redis, S3 credentials, private bucket, plan limits, and worker disk are configured. Do not publish a movie until its distribution rights are confirmed.
