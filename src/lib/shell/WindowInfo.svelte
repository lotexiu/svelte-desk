<script lang="ts">
	import { describeLibrary } from '$lib/framework';
	import { profileSnapshot } from '@lotexiu/atlas/core/profiles';
	import type { TAppDefinition } from '@lotexiu/atlas/core/types';
	import { fromReactive } from '@lotexiu/svelte';

	let { app }: { app: TAppDefinition } = $props();

	const snapshot = fromReactive(profileSnapshot);
	const profile = $derived(snapshot.current.get(app.id));
	const average = $derived(profile === undefined || profile.renders === 0 ? undefined : profile.totalMilliseconds / profile.renders);
	const libraries = $derived(app.libraries.map((name) => ({ name, info: describeLibrary(name) })));
</script>

<aside class="window-info" aria-label="O que {app.title} usa">
	<h3>O que esta janela usa</h3>
	<div class="grid" style="gap: 8px">
		{#each libraries as library (library.name)}
			<div class="grid" style="gap: 2px">
				<div class="row" style="gap: 6px">
					<span class="badge mono">{library.name}</span>
					{#if library.info}
						<span class="small muted">{library.info.package}</span>
					{/if}
				</div>
				{#if library.info}
					<span class="small">{library.info.summary}</span>
				{/if}
			</div>
		{/each}
	</div>
	<h3>Desempenho desta janela</h3>
	<div class="row small">
		<span class="badge">renders: {profile?.renders ?? 0}</span>
		<span class="badge">última {profile ? profile.lastMilliseconds.toFixed(1) + ' ms' : '—'}</span>
		<span class="badge">média {average === undefined ? '—' : average.toFixed(1) + ' ms'}</span>
	</div>
</aside>
