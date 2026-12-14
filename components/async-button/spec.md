# AsyncButton

A button that shows where a task is: idle, pending, success or error. It only handles what you see. Your app runs the task and tells the button its status.

**Use when** a press starts something that takes time and can fail.

**Avoid when**

- The action is instant. Use a normal `<button>`.
- It opens another page. Use a link.

## API

```tsx
const [status, setStatus] = useState<AsyncButtonStatus>("idle");

<AsyncButton status={status} onClick={save}>
  Save
</AsyncButton>
```

The same prop works with a form library, a data library or your own code.

Types: `AsyncButtonProps` in [async-button.tsx](async-button.tsx). Works on React 18.2 and 19.

- `status` is `"idle"` unless you set it.
- While working and done, only the spinner or tick shows. Screen readers hear "Working" or "Done".
- `pendingLabel` and `successLabel` add text beside the icon. `errorLabel` is "Retry" unless you set it.
- Your own icons in the text are sized to match.
- To change the color, set a `bg-*` class, or set `--butterui-primary` to change the edge and shadow too.
- Normal button props work, including `ref` and `className`, except `onDrag`, `onDragStart`, `onDragEnd` and `onAnimationStart`. `type` is `"button"` unless you set it.
- `aria-disabled` from your app blocks presses too.
- It renders two elements: the button, and a hidden status line right after it for screen readers. In a `space-x-*` row or a button group, wrap it in a `div`.

## Behaviour

| Status | Shows | A press |
| --- | --- | --- |
| idle | your text | calls `onClick` |
| pending | spinner, plus `pendingLabel` if set | does nothing |
| success | tick, plus `successLabel` if set | does nothing |
| error | alert icon and `errorLabel`, in red | calls `onClick`, so people can retry |

- While it does nothing, it also does not submit a form.
- Hover lightens the fill and a press flattens the shadow, only when a press would do something. `disabled` fades the button.
- The spinner waits 150ms, so a fast task never flashes it. A retry shows it at once. Once shown, it stays at least 400ms. Presses are blocked the whole time.
- The button never changes the status itself. To go back to idle after success, set it in your app.

## Keyboard and screen readers

- Works like any button with Enter and Space.
- In high contrast mode (forced colors) it shows a border, because shadows are removed there.
- While busy it uses `aria-disabled`, not `disabled`, so it keeps keyboard focus.
- Screen readers hear the label each time the status changes, except when it goes back to idle. An error is read as "Failed." plus the label.

## Motion

| What | Motion | Reduced motion |
| --- | --- | --- |
| Press | shrinks to 98%, `butterSnappy` | none |
| Label change | cross-fades, and the new icon grows from 70%, `butterSnappy` | changes at once |
| Error | shakes left and right like a "no", `butterShake` | none |
| Spinner | spins (CSS `animate-spin`) | fades in and out |

Only `transform` and `opacity` animate. Any motion can turn back halfway.

## Layout and tokens

- All labels sit in the same spot, so the button never changes size. Its width fits the widest of your text and "Retry".
- 36px tall. An invisible area around it makes the tap area 44px tall.
- Look: gold with a soft light from above, a crisp edge and a warm shadow. Error is flat.
- Colors: `--butterui-primary` (gold fill), `primary-foreground` (dark text and icons), `danger` (error), `surface` (under the error fill) and `ring` (focus outline). Corners: `radius`.
- The tick, alert and spinner are plain SVGs at the bottom of the file, with paths from Lucide. No icon package is needed.

## Done when

- Tests cover each status, presses while busy, form submit and `ref`, on React 18.2 and 19.
- The size and focus stay the same in every status.
- VoiceOver and NVDA (two screen readers) read each change once.

## Decisions

| Decision | Why |
| --- | --- |
| The app sets `status` | A UI library should not run your requests or depend on your form library |
| No cancel, timeout or retry logic | Those belong to the app. A press in error is the retry |
| One style: gold with dark text. No `variant` or `size` props | People own the copied file, so they restyle it with `className` or by editing it. Adding a prop later is safe, removing one is not |
