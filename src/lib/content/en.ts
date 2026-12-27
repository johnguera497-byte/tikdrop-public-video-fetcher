import type { LocaleContent } from "./types";

export const en: LocaleContent = {
  homeTitle: "TikDrop — Download public TikTok video and audio",
  homeDescription: "Save public TikTok content you are authorized to download, with no account. MP4 video, MP3 audio and photos through a clear, private interface.",
  heroTitle: "Keep what inspires you. Without losing the thread.",
  heroLead: "Paste a public TikTok link and choose an available format. No accounts, no passwords and no false promises: we only show files a provider actually returns.",
  sections: [
    { title: "A simple download, with permission", paragraphs: [
      "TikDrop is designed for saving your own posts, openly licensed material or content the creator has authorized you to keep. Copy the address from TikTok’s Share button, paste it into the field and choose video, audio or photos. The server checks the link, queries providers in a fixed order and presents only the formats it actually receives.",
      "You do not need an account, a password or a browser extension. If a video is private, belongs to a restricted account or no provider supplies a file, you will see an explanatory error. That is better than a button that leads nowhere or a claim that a download exists when it does not." ] },
    { title: "A quick guide for Android, iPhone and PC", paragraphs: [
      "On Android, open TikTok, tap Share and choose Copy link. Return to TikDrop, paste the address and tap Download. Progress appears inside each button. When finished, the browser saves the file in its download folder, where you can open it with your file manager. On Windows, macOS or Linux the steps are the same and the file goes to the folder configured in your browser.",
      "On iPhone or iPad, copy the link in the same way. After preparing the file, TikDrop can offer Share / save when the browser supports it. Choose Save to Files from the system sheet. No pop-up or installation is required. If Safari does not offer that action, use the regular download and check the Downloads folder in the Files app." ] },
    { title: "Which formats may be available", paragraphs: [
      "For videos, the result card may show MP4 HD and a normal version. Availability depends on the provider and the post: not every link has an HD variant. For audio, the MP3 button appears only when an audio track is returned. On photo posts, each image has its own button and progress, so you can save only what you need.",
      "TikDrop does not convert files on your device or invent a watermark-free version. The parser rejects links identified as watermarked unless the provider explicitly describes them as without a watermark. If a provider changes its response, a format may disappear until it becomes available again." ] },
    { title: "Practical privacy and technical limits", paragraphs: [
      "Resolution happens on the server, never directly from your browser to the providers. We temporarily store the metadata needed to keep a download working for ninety minutes. The visible history of your last ten operations stays in your device’s local storage and can be cleared at any time. We do not ask for an email, name, password or sign-in.",
      "A limit of twenty requests per IP per minute reduces abuse. External providers may block automation, change their pages or stop responding. TikDrop records their health and tries alternatives in order, but it cannot guarantee continuous availability. We do not bypass access controls, protection systems or technical restrictions." ] },
    { title: "Rights, attribution and troubleshooting", paragraphs: [
      "Downloading does not transfer ownership of a work. Before reusing it, check the license, ask for permission and preserve creator attribution. Do not use TikDrop to remove credits, impersonate someone or redistribute private content. TikDrop is not affiliated with TikTok or ByteDance, and files are not permanently hosted on our servers.",
      "If you see an error, check that the link starts with tiktok.com and that the post is still public. Short vm.tiktok.com and vt.tiktok.com links are checked on the server before the identifier is extracted. Wait a minute after reaching the rate limit, resolve an expired link again or try later when providers are down. Never send passwords or private data when asking for help." ] },
  ],
  faqs: [
    { question: "Do I need an account to use TikDrop?", answer: "No. There are no accounts, passwords or sign-ins. You only need the link to a public post and authorization to save it." },
    { question: "Can I download private videos?", answer: "No. TikDrop does not access private content or bypass access controls. Providers may reject a post that is no longer public." },
    { question: "Where is my history stored?", answer: "Your last ten operations are stored in your browser’s local storage. It is not an account history, and you can clear it with one button." },
    { question: "Why is HD not shown?", answer: "HD appears only when a provider returns a valid HD link. We do not generate or promise quality that is unavailable." },
    { question: "How do I save a file on iPhone?", answer: "Prepare the download and, when supported, tap Share / save. Choose Save to Files in the system sheet. You can also try Safari’s regular download." },
    { question: "Can I download only the audio?", answer: "Yes, when the post and provider offer a track. Choose Audio before resolving the link, then use the MP3 button that appears." },
    { question: "What does a providers-down error mean?", answer: "None of the services returned the requested format. It may be temporary or a provider limitation; it is not a reason to bypass a restriction." },
    { question: "May I republish a downloaded file?", answer: "Only if the license or rights holder allows it. Preserve attribution and respect the creator’s rights. Downloading grants no redistribution permission." },
  ],
  audio: { title: "Download public TikTok audio as MP3", description: "Save available audio from public TikTok posts you are authorized to keep, with no registration.", intro: "Paste the link, choose Audio and wait for the server to confirm a real track. We do not generate audio when no provider returns it." },
  stories: { title: "Save public TikTok stories", description: "Check and save public TikTok stories with permission, without accessing private profiles.", intro: "Stories can only be resolved while they are public and available. Copy the direct story link; never try to access restricted content." },
  profile: { title: "Explore a public TikTok profile", description: "Find visible posts from a public TikTok user and open the link you want to resolve.", intro: "Enter a public username to list posts returned by the provider. We do not show private profiles or protected posts." },
  blogTitle: "Guides for thoughtful downloading", blogDescription: "Practical advice about formats, privacy, permissions and troubleshooting public TikTok downloads.",
  articles: [
    { slug: "save-videos-mobile", title: "How to save your TikTok videos on mobile", excerpt: "Copy the right link and find the file on Android or iPhone.", paragraphs: [
      "Start with your own post or material you are allowed to save. In TikTok, open Share and choose Copy link. Avoid copying comments or profile addresses when you need one specific post. TikDrop accepts standard TikTok links and short links.",
      "On Android, downloads usually appear in the Downloads folder. On iPhone, Share / save lets you choose Save to Files when the browser supports it. Otherwise, check Downloads inside Files. Large files need a stable connection and enough free space.",
      "If progress stops, do not tap every button repeatedly. Wait for the operation to finish and use Retry. Resolve the link again after ninety minutes, because temporary provider links may expire." ] },
    { slug: "mp4-hd-or-mp3", title: "MP4 HD, normal MP4 or MP3: which to choose", excerpt: "Quality, size and availability differences for the right format.", paragraphs: [
      "MP4 HD is useful when you need more detail and the provider offers that variant. It usually takes more space. Normal MP4 may be enough for reviewing a reference, sharing an authorized draft or saving data. Missing HD is not something TikDrop can manufacture.",
      "MP3 contains only the returned audio track. It is useful for listening to your own recording or licensed sound, but it grants no synchronization or commercial-use rights. Always check the terms of the sound and original video.",
      "On photo posts, each image downloads separately. You can keep only the images you need and avoid an unnecessary archive. Buttons show real progress whenever the server receives a file length." ] },
    { slug: "permission-and-attribution", title: "Downloading is not the same as having permission", excerpt: "What to check before reuse and how to preserve creator credit.", paragraphs: [
      "A visible post is not an open license. Before editing, publishing or using a recording in a project, check its license or ask the rights holder. Keep a copy of the conversation or terms that authorize your use.",
      "Attribution should be clear and appropriate to the medium. Include the creator’s name and a link to the original post when possible. Do not remove credits or present someone else’s work as your own. Commercial terms may differ from personal-use terms.",
      "TikDrop is limited to public content and does not bypass protections. If a rights holder removes a work or changes its visibility, respect that decision. Takedown requests belong in the published legal channels, without passwords or unnecessary documents." ] },
  ],
};
