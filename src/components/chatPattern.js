// WhatsApp jaisa doodle background (inline SVG tile, koi image asset nahi chahiye)
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180" fill="none" stroke="#8a7f72" stroke-opacity="0.25" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
<rect x="14" y="16" width="34" height="24" rx="8"/><path d="M22 40l-4 9 12-9"/>
<path d="M120 30C112 18 96 30 108 42L120 54L132 42C144 30 128 18 120 30Z"/>
<polygon points="40,112 44,124 57,124 47,132 51,145 40,137 29,145 33,132 23,124 36,124"/>
<circle cx="140" cy="122" r="14"/><path d="M133 127q7 6 14 0"/><path d="M135 117v1M145 117v1"/>
<circle cx="90" cy="80" r="11"/><path d="M90 73v7l5 3"/>
<path d="M156 66v24M156 66l14-4v24"/><circle cx="152" cy="90" r="4"/><circle cx="166" cy="86" r="4"/>
<rect x="66" y="150" width="32" height="22" rx="4"/><circle cx="82" cy="161" r="5"/>
<path d="M18 92c6-8 16-8 22 0"/><path d="M110 160l8-10 8 10z"/>
</svg>`;

export const chatPattern = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;