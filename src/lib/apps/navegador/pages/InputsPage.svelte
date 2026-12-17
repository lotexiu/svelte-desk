<script lang="ts">
	import { KeyboardState, MouseState } from '@lotexiu/typescript';
	import { track } from '@lotexiu/svelte';

	const BUTTON_NAMES = ['esquerdo', 'meio', 'direito'];
	const CODE = `const teclado = new KeyboardState()\nteclado.press(event.code)\nteclado.combo()   // ['ControlLeft', 'KeyK']`;

	const keyboard = new KeyboardState<string>();
	const mouse = new MouseState<number>();
	const keys = track(() => keyboard.combo().join(' + '));
	const buttons = track(() =>
		mouse
			.combo()
			.map((button) => BUTTON_NAMES[button] ?? String(button))
			.join(' + ')
	);
	const position = track(() => `${mouse.position().x}, ${mouse.position().y}`);

	function move(event: PointerEvent) {
		const area = event.currentTarget as HTMLElement;
		const bounds = area.getBoundingClientRect();
		mouse.move(Math.round(event.clientX - bounds.left), Math.round(event.clientY - bounds.top));
	}

	function pressKey(event: KeyboardEvent) {
		if (event.code === 'Tab') return;
		event.preventDefault();
		event.stopPropagation();
		keyboard.press(event.code);
	}

	function pressPointer(event: PointerEvent) {
		const area = event.currentTarget as HTMLElement;
		area.setPointerCapture(event.pointerId);
		area.focus();
		mouse.press(event.button);
		move(event);
	}

	function resetInputs() {
		keyboard.reset();
		mouse.reset();
	}

	function blockContextMenu(event: MouseEvent) {
		event.preventDefault();
		event.stopPropagation();
	}
</script>

<div class="grid">
	<h2>Visor de entradas</h2>
	<p class="muted small">Clique na área, segure teclas e botões. Tab sai dela.</p>
	<div
		class="card"
		role="application"
		aria-label="Área de teste de teclado e mouse"
		tabindex="0"
		style="min-height: 180px; place-content: center; justify-items: center; touch-action: none"
		onkeydown={pressKey}
		onkeyup={(event) => keyboard.release(event.code)}
		onblur={resetInputs}
		onpointermove={move}
		onpointerdown={pressPointer}
		onpointerup={(event) => mouse.release(event.button)}
		oncontextmenu={blockContextMenu}
	>
		<strong class="mono" style="font-size: 22px"
			>{keys.current === '' ? 'nenhuma tecla' : keys.current}</strong
		>
		<span>Botões: {buttons.current === '' ? 'nenhum' : buttons.current}</span>
		<span class="muted small mono">ponteiro {position.current}</span>
	</div>
	<pre class="code">{CODE}</pre>
</div>
