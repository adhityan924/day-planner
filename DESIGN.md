# Design and architecture

The first question is how much time is left. A paper landscape frames a 24-hour dial. Its top is noon, bottom midnight, left 06 and right 18. The angle starts at the bottom and advances clockwise. Clicking a segment jumps to the same item in the timeline. White serif display text, cut edges, ink shadows and translucent metric washes keep tasks distinct from scenery.

```mermaid
flowchart LR
  UI[Today, calendar and assistant] --> A[Action handler]
  P[Notebook and account pages] --> A
  A --> E[Pure scheduling functions]
  E --> S[Shared daily and profile state]
  A --> S
  S --> B[Browser storage and JSON backup]
  S --> V[Scene, clock and page renderers]
  V --> UI
  V --> P
  S --> U[Session undo history]
  U --> S
```

Times are local wall-clock minutes. A day is a set of non-overlapping intervals. The planner takes higher priorities first, breaks ties by longer duration and picks the first available space after now. An explicit move takes precedence over flexible blocks. Fixed or completed blocks are protected. Delays move unfinished flexible work around commitments. Overflow is queued for the following date. Local prompts are deterministic. No payment, identity or scheduling service receives the planner.

## References

The art, interaction code and sample model here are original. [Pact OS](https://github.com/TheVicky1/Pact_OS) informed the time-block model. [dnd kit](https://github.com/clauderic/dnd-kit) informed offering direct placement and a keyboard alternative. [Motion](https://github.com/motiondivision/motion) informed the short settling movement. [FullCalendar](https://github.com/fullcalendar/fullcalendar) informed calendar navigation. Native SVG, CSS and JavaScript keep the page usable without fetching a runtime or font.

A compact assistant button joins the phone dock to leave the metric controls clear. The nav uses a single blue active surface, and the landscape keeps dark shading under the greeting. Changes to scheduled blocks animate from the prior positions. The reduced motion preference disables the movement.

## Studio pass

Use the paper landscape and time dial as the single illustration. Make the paper respond to touch, then settle. Give planning and navigation a coherent direction. Use local assets and native browser motion. Keep the same action on compact screens and use the final frame for reduced motion.
