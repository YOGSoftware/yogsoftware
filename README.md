# YOG Software Website

From this directory run `python3 -m http.server 8766 --bind 127.0.0.1` and visit [My learning path](http://127.0.0.1:8766/explore.html). Choose a grade and goal, open a suggested activity or use the progress grid to jump to any of 52 units. The [lab library](http://127.0.0.1:8766/explore.html#explore) includes paired activities and the memory log. Run `node --test tests/*.mjs` to check the paths, worksheets, progress counts, activities and review schedule.

**Take a test** or open **Skills** to filter the 156 concepts by progress and interest, change depth by goal and subject, and try two different checks per idea. Local practice estimates and recommended labs update after a finished test. The [installation guide](universe/index.html#invitations) covers School sign up and institutional invitations.

The [Learning Tech Tree](https://github.com/BOB0731/learning-tech-tree) goal maps and [Kolibri channels](https://github.com/learningequality/studio-docs/blob/master/docs/kolibri_channels.rst) informed this design. YOG uses its own local modules, route data and worksheets. The public edition keeps progress, project flags and saved worksheets in the browser. School also reads the current learner’s practice and the browser’s invitation packs.

The website and app ship the same `discovery/` and `math/` files, fonts, licenses and YOG mark. Copy updates into the app’s `frontend/dist/` and keep the five activity pages in sync. The website uses `data-edition="site"` and the studio uses `data-edition="app"`. Also copy the privacy notice to `frontend/dist/privacy.html` for standalone use. The app’s copy of the test checks the activities against the actual School guidance.

GitHub Pages deploys this static site from `main`. The [YOG Universe app](https://github.com/YOGSoftware/YOG-Universe) lives in a separate repository.

The homepage and [setup guide](universe/index.html) link directly to [GitHub’s main branch ZIP](https://github.com/YOGSoftware/YOG-Universe/archive/refs/heads/main.zip). Changes merged into the app’s main branch become the next download. Check the launchers and bundled files before merging. A fixed ZIP checksum would go stale as the branch changes.

Keep [the privacy notice](universe/privacy.html) self-contained and in sync with `frontend/interfaces/learning_shared/privacy.html` in the app. Review both copies when storage, hosting, requests or account features change. The app’s [MIT License](https://github.com/YOGSoftware/YOG-Universe/blob/main/LICENSE) covers its original software. This website has its own [credits and notices](website-notices.txt).
