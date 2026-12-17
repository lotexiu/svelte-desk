<script lang="ts">
	import { Checkbox, RadioGroup, Select, Slider, Switch, TextField } from '@lotexiu/typescript';
	import CheckboxView from './Checkbox.svelte';
	import RadioGroupView from './RadioGroup.svelte';
	import SelectView from './Select.svelte';
	import SliderView from './Slider.svelte';
	import SwitchView from './Switch.svelte';
	import TextFieldView from './TextField.svelte';

	let { control, label }: { control: unknown; label: string } = $props();
</script>

{#if control instanceof Slider}
	<SliderView {control} {label} />
{:else if control instanceof Switch}
	<SwitchView {control} {label} />
{:else if control instanceof Checkbox}
	<CheckboxView {control} {label} />
{:else if control instanceof RadioGroup}
	<RadioGroupView control={control as RadioGroup<string, string>} {label} />
{:else if control instanceof TextField}
	<TextFieldView {control} {label} />
{:else if control instanceof Select}
	<SelectView control={control as Select<unknown, string>} {label} />
{:else}
	<span class="muted small">sem visualização para este controle</span>
{/if}
