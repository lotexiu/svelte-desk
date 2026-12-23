<script lang="ts">
	import { fromReactive } from '@lotexiu/svelte';
	import { userApps } from '@lotexiu/atlas/apps/criador/store';
	import AppSandbox from './AppSandbox.svelte';

	let { appId }: { appId: string } = $props();

	const apps = fromReactive(userApps);
	const app = $derived(apps.current.find((candidate) => candidate.id === appId));
</script>

{#if app === undefined}
	<div class="page"><p class="muted">Este app foi excluído.</p></div>
{:else}
	<AppSandbox source={app} title={app.name} />
{/if}
