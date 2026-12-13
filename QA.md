# V0.2 QA — 2026-12-13
Local Edge headless with software WebGL: 320/390/768/1440px, all PASS.
20/20 chapter camera positions distinct within each viewport; 12/12 floor plan selections updated; five chapters; initial CTAs visible; no horizontal overflow; reduced-motion scroll behavior auto; 0 console errors, 0 network loading failures.
Hero screenshots inspected at 390 and 1440px. Rendered actual 3D towers; stylized, not photorealistic.
Not verified: actual mobile GPU performance, Lighthouse, independent Musa audit, cross-browser, fallback failure emulation, production deployment. No client production readiness claim.
# V0.3 increment 1 QA
Local Edge headless / software WebGL: 320, 390, 768, 1440 px. Final run QA PASS.
20/20 chapter camera positions, 12/12 original floor plan choices; all four widths passed tower/floor controls, lighting, catalog filtering, unit-plan link, favorites persistence, comparison limit/clear and linked floor filtering. No horizontal document overflow; both initial CTAs visible; reduced-motion scroll auto. Zero captured console errors and network loading failures. Sampled draw calls: 20-21. JS bundle 510010 bytes raw, 133468 gzip bytes locally (not actual network transfer).
Earlier expanded test sampled previous camera chapter at 1440px; replaced fixed 400ms delay with bounded polling of expected chapter; full rerun passed without changing scene code.
Pending: direct 3D pointer-picking verification, visual fidelity review, physical device GPU/FPS, real network transfer/Lighthouse, accessibility audit, context-loss emulation, independent Musa QA, post-deployment checks. No photorealism or production readiness claim.

## Blueprint increment QA
Local headless Edge, software WebGL: four widths (320,390,768,1440) passed mode on/off, selected floor link to separate page, Tower B level 9 assigned unit B-901, zoom/reset, empty-floor disclosure and sample layout switching. Synthetic pointer events selected a visible 3D floor at each width and triggered blueprint mode. Zero captured console errors or network failures. Physical-device touch and live deployment still require verification.

## Motion refinement
Camera and floor focus use frame-rate-independent damping. Blueprint mode cross-dissolves between two real-time views, targeting 520 ms at normal frame rates; slower GPUs may take longer. Reduced-motion users get immediate changes. Transition render targets are resolution-capped and only used during a blend. Pointer cancellation, scroll-distance and duration checks distinguish taps from scrolling. Headless Edge/software WebGL motion test passed at 320, 390, 768 and 1440 px, with intermediate blend values at every width, no console errors or loading failures. Physical-device FPS and subjective smoothness still need visual review.
