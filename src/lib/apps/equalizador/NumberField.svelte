<script lang="ts">
	import { NumberField } from '@lotexiu/typescript';
	import type { TNumberFieldOptions } from '@lotexiu/typescript';
	import { shortNumber } from '@lotexiu/atlas/apps/equalizador/steps';
	import NumberInput from '$lib/ui/NumberInput.svelte';

	let { label, options }: { label: string; options: TNumberFieldOptions } = $props();

	const control = $derived(new NumberField({ format: shortNumber, ...options }));
</script>

<div class="equalizer-number">
	<NumberInput {control} {label} />
</div>
