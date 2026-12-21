<script lang="ts">
	import { KeyboardState, MouseState } from '@lotexiu/typescript';
	import { InputStateUtils } from '@lotexiu/dom';
	import { track } from '@lotexiu/svelte';

	const BUTTON_NAMES = ['esquerdo', 'meio', 'direito', 'voltar', 'avançar'];
	const CODE = `const teclado = new KeyboardState()\nconst mouse = new MouseState()\nInputStateUtils.bind(area, { keyboard: teclado, mouse })\nteclado.combo()   // ['ControlLeft', 'KeyK']\nmouse.combo()     // [0, 2]: esquerdo + direito`;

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

	function bindInputs(area: HTMLElement) {
		return InputStateUtils.bind(area, { keyboard, mouse });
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
		{@attach bindInputs}
	>
		<strong class="mono" style="font-size: 22px"
			>{keys.current === '' ? 'nenhuma tecla' : keys.current}</strong
		>
		<span>Botões: {buttons.current === '' ? 'nenhum' : buttons.current}</span>
		<span class="muted small mono">ponteiro {position.current}</span>
	</div>
	<pre class="code">{CODE}</pre>
</div>
