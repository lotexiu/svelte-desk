<script lang="ts">
	import { PRIORITY_LABELS } from '@lotexiu/atlas/apps/concorrencia/scheduler';
	import type { TTask, TTaskPriority } from '@lotexiu/atlas/apps/concorrencia/scheduler';

	const TONES: Readonly<Record<TTaskPriority, string>> = { high: 'danger', normal: 'warning', low: 'success' };

	let { task, now }: { task: TTask; now: number } = $props();

	const progress = $derived.by(() => {
		if (task.state === 'done') return 1;
		if (task.state === 'running' && task.startedAt !== undefined) return Math.max(0, Math.min(1, (now - task.startedAt) / task.duration));
		return 0;
	});
</script>

<div class="card" style="padding: 8px; min-width: 110px; position: relative; overflow: hidden">
	<div style="position: absolute; inset: 0 auto 0 0; background: var(--accent-soft)" style:width="{progress * 100}%"></div>
	<div class="row small" style="position: relative; gap: 6px">
		<span class="mono">#{task.id}</span>
		<span class="badge" data-tone={TONES[task.priority]}>{PRIORITY_LABELS[task.priority]}</span>
		<span class="muted">{(task.duration / 1000).toFixed(1)} s</span>
	</div>
</div>
