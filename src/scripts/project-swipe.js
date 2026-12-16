export function bindSwipe(track, onStep) {
	// Leave vertical panning and zoom to the browser. A swipe must not open the case.
	let start;
	let swiped = false;
	track.addEventListener("pointerdown", (event) => {
		swiped = false;
		start = event.isPrimary && event.pointerType === "touch" ? event : null;
	});
	track.addEventListener("pointercancel", () => {
		start = null;
	});
	track.addEventListener("pointerup", (event) => {
		if (start?.pointerId !== event.pointerId) return;
		const dx = event.clientX - start.clientX;
		const dy = event.clientY - start.clientY;
		start = null;
		if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
		swiped = true;
		onStep(dx < 0 ? 1 : -1);
	});
	track.addEventListener(
		"click",
		(event) => {
			if (swiped && event.detail) {
				event.preventDefault();
				event.stopPropagation();
			}
		},
		true,
	);
}
