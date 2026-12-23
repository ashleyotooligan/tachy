# Publish Tachy on GitHub

Create an empty public repository named **tachy** under **xcxc3426**. The project already includes a README, license and ignore rules. Skip GitHub’s starter files.

## Upload

Extract the ZIP. Open its inner `tachy` folder. In the empty repository choose **uploading an existing file** (or **Add file → Upload files**). Drag the contents of the folder into the drop area, including subfolders. Check for paths like `src/market/run.mjs` before committing. Do not upload the ZIP itself or a nested parent folder.

All five screenshots and the logo sit next to `README.md`. The page `index.html` is self-contained. Keep the remaining directories so users can rebuild, run tests and inspect the experiment. Git or GitHub Desktop is the most reliable way to include hidden files.

For a new empty remote, an alternative is to open a terminal in the extracted folder and run:

```sh
git init -b main
git add .
git status --short
git commit -m "Introduce Tachy: eight agents, a private receipt and a public count"
git remote add origin https://github.com/xcxc3426/tachy.git
git push -u origin main
```

## Pages

1. Open [Settings → Pages](https://github.com/xcxc3426/tachy/settings/pages) after creating the repository.
2. Under **Build and deployment**, choose **Deploy from a branch**, select **main** and **/ (root)**, and save.
3. After the deployment succeeds, visit [the market](https://xcxc3426.github.io/tachy/). Test [the public ledger](https://xcxc3426.github.io/tachy/#view=book&tick=48&width=8&seed=42) directly. A successful load shows six published batches at tick 48.

Changing the username or repository name? Update the links in the README, this guide and the About dialog in `src/web/app.mjs`. Run `npm run build` afterwards. No environment variables or API secrets are needed.

[GitHub Pages configuration guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Back to README](../README.md)
