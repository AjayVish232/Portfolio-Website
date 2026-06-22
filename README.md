# Portfolio Website

Simple responsive portfolio scaffold. Edit the files to add your content and projects.

Preview locally:

```bash
# from workspace root
python3 -m http.server 8000
# then open http://localhost:8000 in your browser
```

Files created:
- index.html — main page
- styles.css — styles
- script.js — small UI helpers

Admin UI:

- Open `admin.html` to add, edit, delete projects from the browser. Projects are saved to your browser's `localStorage`.
- Use the Export button to download `projects.json` as a backup and Import to restore.

Notes on persistence:

- The admin UI stores project data locally in the browser — this is intentional for a simple static site. If you want changes to be saved to the repository, export the JSON and update the repo files manually or set up a backend integration.

Syncing projects to the repo (optional)

You can keep `projects.json` in the repository as the canonical source of projects and inject its contents into `index.html` for commits. A helper script is provided at `scripts/sync_projects.py`.

Example:

```bash
# generate or edit projects.json (or export from admin UI)
python3 scripts/sync_projects.py --json projects.json --html index.html
# review changes, then commit and push
git add projects.json index.html
git commit -m "Update projects"
git push
```

The script replaces the HTML between `<!-- PROJECTS_START -->` and `<!-- PROJECTS_END -->` with static markup generated from `projects.json`. Keep in mind that the admin UI uses localStorage; if you want changes made in the admin UI to be reflected in the repo, export the JSON and run the sync script before committing.

Automatic sync on push

This repository includes a GitHub Action `.github/workflows/sync-projects.yml` that runs `scripts/sync_projects.py` on every push to `main`. If `projects.json` was updated and the generated `index.html` changes, the workflow will commit the generated HTML back to the repository.

If you prefer to control sync manually, you can disable or remove the workflow.

Deploy to GitHub Pages:

1. Push this repo to GitHub.
2. In the repository settings enable GitHub Pages from the `main` branch (root).

Or use `gh`:

```bash
git add . && git commit -m "Add portfolio site" && git push origin main
gh repo view --web
```
# Portfolio-Website