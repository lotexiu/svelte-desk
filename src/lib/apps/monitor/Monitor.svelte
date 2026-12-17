<script lang="ts">
	import { Tabs } from '@lotexiu/typescript';
	import type { Component } from 'svelte';
	import TabsView from '$lib/ui/Tabs.svelte';
	import BenchmarksTab from './BenchmarksTab.svelte';
	import Overview from './Overview.svelte';
	import Processes from './Processes.svelte';
	import Resources from './Resources.svelte';
	import ThreadsTab from './ThreadsTab.svelte';

	const SECTIONS: Readonly<Record<string, Component>> = {
		overview: Overview,
		processes: Processes,
		resources: Resources,
		threads: ThreadsTab,
		benchmarks: BenchmarksTab
	};

	const sections = new Tabs<unknown, string>({
		items: [
			{ value: 'overview', label: 'Desempenho' },
			{ value: 'processes', label: 'Janelas' },
			{ value: 'resources', label: 'Recursos' },
			{ value: 'threads', label: 'Threads' },
			{ value: 'benchmarks', label: 'Benchmarks da lib' }
		]
	});
</script>

<div style="padding: 0 var(--gap)">
	<TabsView control={sections} label="Seções do monitor">
		{#snippet children(key)}
			{@const Section = SECTIONS[key]}
			<Section />
		{/snippet}
	</TabsView>
</div>
