<script lang="ts">
	import { whileElementVisible } from '@lotexiu/atlas/ui/while-visible';
	import { Random, Slider, ticker } from '@lotexiu/typescript';
	import { PRIORITY_LABELS, Scheduler } from '@lotexiu/atlas/apps/concorrencia/scheduler';
	import type { TTaskPriority } from '@lotexiu/atlas/apps/concorrencia/scheduler';
	import { fromReactive } from '@lotexiu/svelte';
	import PageHeader from '$lib/ui/PageHeader.svelte';
	import SliderView from '$lib/ui/Slider.svelte';
	import TaskChip from './TaskChip.svelte';

	const PRIORITIES: readonly TTaskPriority[] = ['high', 'normal', 'low'];
	const CODE = 'const semaforo = new Semaphore(2)\nconst fila = new PriorityQueue((a, b) => a.prioridade - b.prioridade)\nconst liberar = semaforo.tryAcquire()\nif (liberar) executar(fila.pop()).finally(liberar)';

	const permitsSlider = new Slider({ min: 1, max: 5, step: 1, value: 2 });
	const permits = fromReactive(permitsSlider.value);
	const scheduler = new Scheduler(2);
	const random = new Random(8);
	const tasks = fromReactive(scheduler.tasks);
	const refresh = ticker(50);
	const tick = fromReactive(refresh.count);

	const now = $derived.by(() => {
		void tick.current;
		return performance.now();
	});
	const running = $derived(tasks.current.filter((task) => task.state === 'running'));
	const queued = $derived(tasks.current.filter((task) => task.state === 'queued').sort((left, right) => PRIORITIES.indexOf(left.priority) - PRIORITIES.indexOf(right.priority) || left.id - right.id));
	const finished = $derived(tasks.current.filter((task) => task.state === 'done'));

	const refreshWhileVisible = (element: Element) =>
		whileElementVisible(element, () => {
			refresh.start();
			return refresh.stop;
		});

	$effect(() => scheduler.setPermits(permits.current));

	$effect(() => {
		return () => {
			scheduler.dispose();
		};
	});

	function addTask(priority: TTaskPriority) {
		scheduler.add(priority, random.int(1200, 3600));
	}

	function addRandomTasks() {
		for (let index = 0; index < 8; index++) addTask(PRIORITIES[random.int(0, 2)]);
	}
</script>

<div class="page" {@attach refreshWhileVisible}>
	<PageHeader title="Concorrência" summary="O Semaphore deixa no máximo N tarefas rodarem ao mesmo tempo; a PriorityQueue decide quem entra primeiro. Com 1 permissão é o comportamento de um Mutex." />
	<div class="card">
		<div class="row"><span class="small muted">Permissões (tarefas ao mesmo tempo)</span><div style="width: 200px"><SliderView control={permitsSlider} label="Permissões" /></div></div>
		<div class="row">
			{#each PRIORITIES as priority (priority)}
				<button class="btn" data-size="small" onclick={() => addTask(priority)}>+ tarefa {PRIORITY_LABELS[priority]}</button>
			{/each}
			<button class="btn" data-size="small" onclick={addRandomTasks}>+ 8 aleatórias</button>
		</div>
	</div>
	<div class="card">
		<h3>Rodando — {running.length} de {permits.current}</h3>
		<div class="row">
			{#each running as task (task.id)}<TaskChip {task} {now} />{/each}
			{#if running.length === 0}<span class="small muted">ninguém rodando</span>{/if}
		</div>
	</div>
	<div class="card">
		<h3>Na fila — {queued.length} (a de maior prioridade sai primeiro, empate pela ordem de chegada)</h3>
		<div class="row">
			{#each queued as task (task.id)}<TaskChip {task} {now} />{/each}
			{#if queued.length === 0}<span class="small muted">fila vazia</span>{/if}
		</div>
	</div>
	<div class="card">
		<h3>Concluídas</h3>
		<div class="row">
			{#each finished as task (task.id)}<TaskChip {task} {now} />{/each}
		</div>
	</div>
	<pre class="code">{CODE}</pre>
</div>
