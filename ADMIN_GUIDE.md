# Managing the Study

## Getting in

Open /admin. If it says the workspace is locked, follow [the one-time connection guide](SUPABASE_SETUP.md). Sign in with your administrator email and password. Enter the six-digit authenticator code when prompted. Use Forgot password for recovery. Open the newest email link in the same browser and profile that requested it. The local website must be running. Sign out from the bottom of the sidebar when you finish.

The sidebar button hides or opens the navigation. The sun and moon control changes the dashboard theme on this device. Website opens the public site in another tab. The overview counts only managed records. Development examples and repository files are excluded.

## Everyday publishing

1. Choose a new item in Overview. Give it a title. The generated URL slug can be edited before publishing. A published or scheduled slug stays fixed until you unpublish.
2. Fill in the details. The editor saves after a short pause. Wait for Saved. If you see Save failed, keep the tab open and use Retry. For a newer-version warning, copy your changes elsewhere before reloading. There is no offline queue after closing the tab.
3. Select Preview to see the saved draft. It refreshes when the next save succeeds. Preview requires your session and is never a public share link.
4. Publish makes the current draft public. Schedule stores a separate copy for a future time in the timezone shown, initially Asia/Karachi. The article date is a label. It does not schedule publication. Later autosaves keep both the currently visible version and an existing scheduled copy intact. Schedule again to replace the pending copy. Publish replaces it immediately. Unpublish removes both.
5. Archive removes the item from public view. Save it as a draft to resume. Trash retains recovery. Restore returns it to draft. Permanent removal also removes revision history. Move dependent children before deleting a parent.
6. Open Revision history on a saved item to compare the earlier and current documents. Restore draft copies the earlier content and ordering into a new version. The current version remains in history. Review and publish the restored draft separately.

## Your journal and contacts

In About, add a name, headline, introduction, biography, photo, CV, signature and contact details. Create additional sections for education, interests, books or any topic. Type a heading or choose a suggested one. Drag the numbered grip or use the arrows. A hidden section remains in the editor only. Publish when ready.

Social links starts with the confirmed Substack profile. Enter a platform name, label, username, icon name and address. Use a full HTTPS link or mailto address. The icon field accepts a platform name. Unsupported names use a generic symbol. Featured adds a small star. Hide a profile to keep it off the published card. The contact email enables Copy email. Check Preview and publish. A visitor can open the wax-sealed envelope on the desk or the envelope in the site header. Escape closes the card.

## Projects and lessons

Choose Projects → New project. Fill in the summary, dates, status, comma-separated tools and tags, links, cover and thumbnail. Select local file addresses from the field suggestions. Add screenshots and downloads individually. Drag the grips to reorder. Add optional sections after the main write-up. The project list supports search, state filters, sorting and duplication.

In Learn, create a subject, then a course linked to that subject and a chapter linked to the course. A lesson can also stand alone. Select the parent in the lesson editor to move it. Publish parent items before their children. A hidden parent hides its dependent entries. Select Order on the unfiltered Lessons list to drag lessons into order. That ordering takes effect immediately. Use the numeric order field if using a keyboard.

## Writing

Choose Writing → New article. Local stores an essay here. Substack and External point readers to the original URL. Set author, date, reading minutes if desired, categories, tags, SEO and sharing details.

Use the toolbar or type / and choose a command. Standard shortcuts such as Ctrl or Command with B, I, Z work in the visual editor. Select text before adding a link. Insert opens an approved block menu. Use Equation for LaTeX with live preview, Image for a captioned illustration, Parabola for a graph, and Quiz for choices with a one-based answer number. Interactive blocks appear as structured code in the editor. Use Preview to try them. For conventional footnote references use Markdown syntax such as `word[^1]` and a later line `[^1]: Source text`. The Footnote block is a separate small note.

Import Markdown replaces the body after confirmation. Export Markdown downloads the body. The JSON backup includes separate sections, metadata and revisions. For advanced Markdown, edit in Markdown mode and check Preview before switching to visual editing. Rich text conversion can normalize whitespace, tables and extensions. Keep your original file.

## Substack

In Settings enter the actual publication feed in the form https://publication.substack.com/feed and save. A profile address is different from a publication feed. Writing → Manage Substack → Sync now adds new links as drafts. Review the imported metadata and publish only the ones you want. No full article is copied. Custom-domain feeds and automatic background synchronization are not enabled. Use manual external entries for custom domains.

## Media and backups

Drop one or more JPEG, PNG, WebP or PDF files into Media library. Keep each under 4 MB. The library stores an optimized WebP and keeps the original private. Use Original file for the unmodified image and keep an independent offline copy. Set a folder, name, alt text and caption, then Save. Files start private. Make a file public only when it can be shared by anyone with the link. Select the file in a content field or paste its URL. Replacing a file updates every reference, including historical references. Download the old file first.

Backups → Download JSON saves content and revision history. Use Download in Media to save individual stored files. For a complete independent copy, export both private buckets, study-files and study-originals, with a trusted storage client preserving every object path, and take a PostgreSQL backup. For a full disaster recovery restore the database and bucket together. JSON restore merges into an existing workspace and does not rebuild missing binaries or their permissions. Review additions, overwrites and live items, then confirm only after taking a fresh backup. A changed preview must be regenerated.

## Settings

The public defaults take effect on Publish. Administrative timezone, draft defaults, feed and preview preferences use saved settings. Enter featured selections as slugs. Visitor preferences on a device take priority over defaults. Turning off effects changes the default live room choice. Visitors can still explicitly choose 3D. The decorative interactions setting affects selected optional hotspots. The four destinations and envelope remain accessible.
