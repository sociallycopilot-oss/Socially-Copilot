# Chapter 11 — ImageKit AI Image Transformations

**Reference:** `Reference Chapters/Chapter 11.txt`  
**Depends on:** Chapter 7 (media upload already works via ImageKit)  
**Produces:** In-app image editor with AI-powered transformations (remove background, retouch, upscale, effects)

---

## Goal

When a user uploads media on the compose page, give them an **"Edit" button** that opens a dialog with AI transformation options powered by ImageKit's URL-based API. No additional SDK needed — transformations are applied by modifying the image URL.

---

## What gets built

### Edit dialog on compose page

When the user uploads an image:
1. A small **edit/AI icon** appears on the image thumbnail.
2. Clicking it opens a **dialog/modal** with:
   - Original image preview on the right
   - Transformation tools on the left:

| Tool | ImageKit transform | URL parameter example |
|------|-------------------|----------------------|
| Remove Background | AI background removal | `tr=e-bgremove` |
| Retouch | AI skin/object retouching | `tr=e-retouch` |
| Upscale | AI image upscaling | `tr=e-upscale` |
| Resize | Width/height change | `tr=w-800,h-600` |
| Crop | Smart crop | `tr=fo-auto` |
| Effects | Blur, sharpen, grayscale | `tr=e-blur-10`, `tr=e-sharpen`, `tr=e-grayscale` |

3. User selects a transformation → preview updates in real-time (just change the URL).
4. "Apply & Save" → the transformed URL replaces the original in the post's media.

### How ImageKit URL transforms work

ImageKit images are served from your URL endpoint. Transformations are applied by adding `tr=` parameters to the URL path:

```
Original:  https://ik.imagekit.io/your_id/image.jpg
Resized:   https://ik.imagekit.io/your_id/tr:w-800,h-600/image.jpg
No BG:     https://ik.imagekit.io/your_id/tr:e-bgremove/image.jpg
Combined:  https://ik.imagekit.io/your_id/tr:e-bgremove,w-800/image.jpg
```

No server-side processing needed — the transformation happens on ImageKit's CDN.

---

## Current repo status

**✅ Complete.** `ImageEditor.tsx`, `imagekit-transforms.ts`, and compose-page edit button wired. Pro plan gate enforced via `checkPlanLimit("ai-transforms")`.

---

## Implementation tasks

1. **Create image editor dialog** — `src/components/compose/ImageEditor.tsx`:
   - Receives the ImageKit image URL as a prop
   - Left panel: list of transformation buttons
   - Right panel: `<img>` tag with dynamically constructed URL
   - State tracks which transforms are active

2. **Build transform URL builder** — `src/lib/imagekit-transforms.ts`:
   ```ts
   export function buildTransformUrl(baseUrl: string, transforms: string[]): string {
     if (transforms.length === 0) return baseUrl;
     const trString = transforms.join(",");
     // Insert tr: parameter into the ImageKit URL path
     return baseUrl.replace("/your_id/", `/your_id/tr:${trString}/`);
   }
   ```

3. **Add edit button to media thumbnails** on compose page — shows only after upload completes.

4. **Wire "Apply & Save":**
   - Replace the media URL in the post state with the transformed URL
   - Optionally: upload the transformed version as a new file to ImageKit for permanence
   - Update the `media` table row if needed

5. **Handle multiple transforms** — user should be able to stack: e.g., remove background + resize.

---

## Known gaps in reference

- **No code shown** — the video demonstrates the result but the implementation is "tell the AI agent to add it." The task list above is your implementation spec.
- **URL format varies** — ImageKit's transform URL syntax depends on how the URL endpoint is configured. Check [ImageKit transformation docs](https://docs.imagekit.io/features/image-transformations) for the exact format.
- **Some transforms are paid** — AI transforms like `e-bgremove` may require a paid ImageKit plan or consume credits. Free tier has limits. Test with a small image first.
- **Preview performance** — each transform parameter change triggers a new CDN request. ImageKit caches transformed images, but the first request may be slow. Show a loading spinner.
- **The video doesn't persist the transformed URL** properly — the user applies transforms, sees the preview, but it's not clear if the final URL is saved to the DB. Make sure "Apply & Save" actually updates the `media.url` field.

---

## Acceptance criteria

- [ ] Edit icon appears on uploaded image thumbnails on compose page
- [ ] Clicking edit opens a dialog with transformation options
- [ ] Selecting a transform updates the preview image in real-time
- [ ] Multiple transforms can be stacked
- [ ] "Apply & Save" updates the image in the compose form
- [ ] Transformed URL is saved when the post is created/updated
- [ ] Dialog can be closed without applying changes (cancel)
- [ ] `npm run build` passes

---

## ImageKit documentation reference

- Transformations overview: `https://docs.imagekit.io/features/image-transformations`
- AI transforms: `https://docs.imagekit.io/features/image-transformations/ai-transformations`
- URL endpoint format: `https://docs.imagekit.io/integration/url-endpoints`

---

**Next → [Chapter 12: Auto-Reply](./chapter-12-auto-reply.md)**
