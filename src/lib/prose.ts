// shared by blog posts and tierlist write-ups.
// long-form reading: newsreader serif, full-brightness text, narrow column.
// mono is kept for the small metadata so it still feels like the rest of the
// site. tailwind's preflight strips list bullets and heading sizes, so put
// back what a post is likely to use
export const prose = [
  "space-y-4 text-[17px] leading-[1.65] text-foreground md:text-[18px]",
  "[&_a]:underline [&_a]:decoration-(--muted) [&_a]:underline-offset-4 [&_a:hover]:text-(--accent) [&_a:hover]:decoration-(--accent)",
  "[&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5",
  "[&_li::marker]:text-(--muted)",
  "[&_strong]:font-medium [&_strong]:text-foreground",
  "[&_h1]:mt-12! [&_h1]:mb-1! [&_h1]:text-xl [&_h1]:font-medium [&_h1]:tracking-tight [&_h1]:text-foreground md:[&_h1]:text-2xl",
  "[&_h2]:mt-12! [&_h2]:mb-1! [&_h2]:text-lg [&_h2]:font-medium [&_h2]:tracking-tight [&_h2]:text-foreground md:[&_h2]:text-xl",
  "[&_h3]:mt-10! [&_h3]:mb-2! [&_h3]:font-mono [&_h3]:text-xs [&_h3]:uppercase [&_h3]:tracking-[0.15em] [&_h3]:text-(--muted)",
  "[&>:first-child]:mt-0!",
  "[&_hr]:my-12! [&_hr]:border-(--border)",
  "[&_img]:my-6 [&_img]:rounded-md [&_img]:border [&_img]:border-(--border)",
  // an *italic line* right under a photo reads as its caption
  "[&_p:has(>img)+p>em:only-child]:block [&_p:has(>img)+p>em:only-child]:-mt-4 [&_p:has(>img)+p>em:only-child]:text-[13px] [&_p:has(>img)+p>em:only-child]:text-(--muted)",
  "[&_blockquote]:border-l [&_blockquote]:border-(--border) [&_blockquote]:pl-4 [&_blockquote]:text-(--text)/70",
  "[&_code]:text-[0.9em] [&_code]:text-(--accent)",
].join(" ");
