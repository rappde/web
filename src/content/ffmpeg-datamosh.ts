import type { GeoPageContent } from './datamoshing'

/* /ffmpeg-datamosh, English only. Every command was run on 2026-12-30 with
   ffmpeg 8.1.2 (gyan.dev full build) in PowerShell. The two clips on the page
   are the output of exactly these commands. Retest before changing one. */

const DATE = '2026-12-30T00:00:00+01:00'

export const ffmpegDatamosh: GeoPageContent = {
  path: '/ffmpeg-datamosh',
  headline: 'Datamosh with FFmpeg: melt and bloom, with commands',
  meta: {
    title: 'FFmpeg datamosh: melt and bloom, commands to copy',
    description:
      'Datamosh a video with nothing but FFmpeg. Tested commands for the melt and the bloom, the clips they made, and what to change. Free, no Avidemux, no scripts.',
    ogTitle: 'Datamosh with FFmpeg: melt and bloom',
    ogDescription: 'Tested commands to copy, and the clips they made.',
  },
  h1: 'FFmpeg datamosh',
  em: 8.13,
  stage: {
    poster: '/mosh/ffmpeg-melt.jpg',
    video: '/mosh/ffmpeg-melt.mp4',
    alt: 'Datamosh made with FFmpeg: a walking robot pushes through a picture of floppy disks',
  },
  tldr: 'FFmpeg can datamosh a video alone, without Avidemux and without scripts. This clip came out of the first three commands below.',
  go: { label: 'Or with one click', href: '/mosh_unit' },
  datePublished: DATE,
  dateModified: DATE,
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'What is datamoshing?', path: '/datamoshing' },
    { name: 'FFmpeg datamosh', path: '/ffmpeg-datamosh' },
  ],
  columns: [
    {
      wide: 2,
      blocks: [
        { kind: 'h', text: 'Melt: one shot runs into the next' },
        { kind: 'p', text: 'Take a video with a hard cut in it and call it clip.mp4.' },
        {
          kind: 'commands',
          commands: [
            { text: 'Convert to Xvid. It puts a keyframe at every cut.', code: 'ffmpeg -i clip.mp4 -an -c:v libxvid -q:v 3 -g 600 clip.avi' },
            { text: 'Drop every keyframe except the first.', code: `ffmpeg -i clip.avi -c copy -bsf:v "noise=drop='key*gt(n,0)'" melt.avi` },
            { text: 'Save the damage as a normal MP4.', code: 'ffmpeg -i melt.avi -c:v libx264 -pix_fmt yuv420p melt.mp4' },
          ],
        },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'What happens' },
        { kind: 'p', text: 'A keyframe is a full picture. The frames after it only store what moves. Without the second keyframe, the movement of the new shot pushes the old picture around.' },
        { kind: 'h', text: 'Sound' },
        { kind: 'p', text: 'The commands leave the sound out. This puts it back:' },
        { kind: 'commands', commands: [{ text: 'Picture from one file, sound from the other.', code: 'ffmpeg -i melt.mp4 -i clip.mp4 -map 0:v -map 1:a -c copy melt-sound.mp4' }] },
      ],
    },
    {
      wide: 2,
      blocks: [
        { kind: 'h', text: 'Bloom: one movement repeats' },
        { kind: 'p', text: 'Any clip with movement works, a cut is not needed. Convert it first with command 1 from above.' },
        {
          kind: 'commands',
          commands: [
            { text: 'Keep the start, up to frame 40.', code: `ffmpeg -i clip.avi -c copy -bsf:v "noise=drop='gt(n,40)'" -f m4v start.m4v` },
            { text: 'Cut out five frames of movement.', code: `ffmpeg -i clip.avi -c copy -bsf:v "noise=drop='not(between(n,41,45))'" -f m4v move.m4v` },
            { text: 'Play the start, then the movement again and again.', code: 'ffmpeg -i "concat:start.m4v|move.m4v|move.m4v|move.m4v|move.m4v|move.m4v|move.m4v|move.m4v|move.m4v" -c:v libx264 -pix_fmt yuv420p bloom.mp4' },
          ],
        },
      ],
    },
    {
      blocks: [
        { kind: 'clip', clip: { poster: '/mosh/ffmpeg-bloom.jpg', video: '/mosh/ffmpeg-bloom.mp4', alt: 'Bloom made with FFmpeg: the walking robot smears over the metal table' } },
        { kind: 'p', text: 'Five frames of a walking robot, repeated eight times.' },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'What to change' },
        {
          kind: 'facts',
          facts: [
            { name: '41,45', text: 'The frames that repeat. Pick a moment with a lot of movement.' },
            { name: 'move.m4v', text: 'Write it more often and it smears further.' },
            { name: '40', text: 'Where the bloom starts. At 30 frames per second, 40 is after 1.3 seconds.' },
            { name: '-q:v 3', text: 'Quality. A higher number gives bigger blocks.' },
          ],
        },
      ],
    },
    {
      blocks: [
        { kind: 'h', text: 'If it does not work' },
        {
          kind: 'facts',
          facts: [
            { name: 'Unknown encoder', text: 'Your FFmpeg has no Xvid. The full build from gyan.dev has it.' },
            { name: 'Looks clean', text: 'The melt needs a hard cut. A soft fade gets no keyframe.' },
            { name: 'Jumps back', text: 'The clip is longer than 600 frames. Raise the number after -g.' },
          ],
        },
      ],
    },
    { blocks: [{ kind: 'h', text: 'Questions' }, { kind: 'faq' }] },
  ],
  faq: [
    { q: 'Do I need Avidemux as well?', a: 'No. The noise filter in FFmpeg can drop single frames without touching the rest, and that is all a melt needs.' },
    { q: 'Why convert to Xvid first?', a: 'It is an older codec with simple frames that survive the damage. It also sets a keyframe at each cut, which is the one you want to remove.' },
    { q: 'Which version was this tested with?', a: 'FFmpeg 8.1 on Windows, in PowerShell.' },
  ],
  related: [
    { label: 'What is datamoshing?', href: '/datamoshing' },
    { label: 'How to datamosh', href: '/how-to-datamosh' },
    { label: 'Datamoshing tools', href: '/datamoshing-tools' },
  ],
}
