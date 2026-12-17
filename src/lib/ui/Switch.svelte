<script lang="ts">
	import type { Switch } from '@lotexiu/typescript';
	import { part } from '$lib/reactive.svelte';

	let { control, label }: { control: Switch; label: string } = $props();
</script>

<button class="switch" aria-label={label} onclick={() => control.toggle()} onkeydown={control.keydown} {@attach part(control, 'root')}>
	<span class="switch-thumb" {@attach part(control, 'thumb')}></span>
</button>
