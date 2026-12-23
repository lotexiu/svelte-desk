<script lang="ts">
	import { desk, openApp, windowDesk } from '@lotexiu/atlas/core/desk';
	import type { TAppDefinition } from '@lotexiu/atlas/core/types';
	import { fromReactive } from '@lotexiu/svelte';
	import { APP_COMPONENTS } from '../app-components';
	import SampleWindow from './SampleWindow.svelte';
	import WindowRow from './WindowRow.svelte';

	const CODE = `const desk = new WindowManager({ bounds: deskArea })
desk.open('notas', { size: { width: 420, height: 300 }, data: app })

const frame = desk.get('notas').frame   // WindowFrame
frame.maximize()                          // state() === 'maximized'
frame.startGesture('se', { x, y })        // redimensiona pelo canto
desk.toggle('notas')                      // botão da barra de tarefas`;

	const windows = fromReactive(desk.windows);
	const orderedWindows = $derived([...windows.current].sort((left, right) => left.id.localeCompare(right.id)));
	let counter = 0;

	function openSample() {
		counter += 1;
		const definition: TAppDefinition = { id: `exemplo-${counter}`, title: `Janela ${counter}`, summary: '', category: 'janelas', icon: 'StickyNote', size: { width: 360, height: 220 }, libraries: [], helpTopic: 'janelas' };
		APP_COMPONENTS.set(definition.id, SampleWindow);
		openApp(definition);
	}

	function closeSamples() {
		orderedWindows.filter((managed) => managed.id.startsWith('exemplo-')).forEach((managed) => desk.close(managed.id));
	}
</script>

<div class="page">
	<div>
		<h1>Janelas</h1>
		<p class="muted">Cada janela deste desktop é um <span class="mono">WindowFrame</span>; o <span class="mono">WindowManager</span> guarda a ordem, o foco e onde abre a próxima.</p>
	</div>
	<div class="row">
		<button class="btn" data-kind="primary" onclick={openSample}>Abrir janela de exemplo</button>
		<button class="btn" onclick={() => desk.minimizeAll()}>Minimizar todas</button>
		<button class="btn" onclick={() => windowDesk.arrange('tile')}>Lado a lado</button>
		<button class="btn" onclick={() => windowDesk.arrange('cascade')}>Em cascata</button>
		<button class="btn" data-kind="danger" onclick={closeSamples}>Fechar exemplos</button>
	</div>
	<div class="card" style="overflow-x: auto">
		<h3>Janelas abertas ({windows.current.length}) — ao vivo</h3>
		<table style="width: 100%; border-collapse: collapse; text-align: left">
			<thead class="muted small"><tr><th>id</th><th>estado</th><th>posição</th><th>tamanho</th><th>camada</th><th>gesto</th><th>encaixe</th><th>área</th><th></th></tr></thead>
			<tbody>
				{#each orderedWindows as managed (managed.id)}
					<WindowRow {managed} />
				{/each}
			</tbody>
		</table>
	</div>
	<pre class="code">{CODE}</pre>
</div>
