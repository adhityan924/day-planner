# Day Planner Pro

![Day Planner Pro interface](docs/overview.jpg)

Turn a sentence into a schedule. Write **Gym at 5, buy milk**, press Enter, then choose **Plan my day**. Select an arc on the dial to find a block. Drag a flexible block to a free slot or another row. On touch screens drag from the edit control to keep page scrolling available. Select the task name to edit the date and time with the keyboard. Press Escape to cancel a drag. **Running late** leaves fixed appointments in place. **Undo** restores the prior change in this tab.

## Run locally

From this folder run `python3 -m http.server 3033 --bind 127.0.0.1 --directory web`. Visit [Day Planner Pro](http://127.0.0.1:3033/). Stop with Control-C. Use `node --test` here for the offline tests with Node 24. There is no install, API key or build.

## Try it

- Ask **Move lunch to 2pm** or **When am I free?**. The assistant matches local rules. Type to stay offline. Optional dictation needs microphone permission and may use the browser vendor's transcription service.
- Open Calendar to plan a different day. Enter a duration with **Study for 45 min**. Plain 1 through 7 mean afternoon or evening. Include am or pm for clarity. Move items from the unscheduled list to a chosen time or let the planner choose.
- Explore the pages menu for training, a guided yoga flow, growing seasons, study tools and travel. Click the avatar for preferences, backup, restore, sample reset and sign-in previews.
- Maya, the forecast, places, habits, account details and transactions are illustrative. No bank, account service, external calendar or model is connected. The sign-in screens are a design demo. Never enter real credentials.
- Changes stay in this browser's local storage. Anyone with access to this profile can read them. Use one tab to edit. Export a JSON backup before clearing site data. Restoring replaces the current planner and can be undone in the same session.

See [design and sources](DESIGN.md) and [scope and checks](PLAN.md).

[Desktop](docs/cover.jpg) · [Phone](docs/compact.jpg) · [Dark mode](docs/night.jpg) · [After a change](docs/moved.jpg)
