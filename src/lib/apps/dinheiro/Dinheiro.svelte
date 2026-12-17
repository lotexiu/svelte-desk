<script lang="ts">
	import { Decimal } from '@lotexiu/typescript';
	import PageHeader from '$lib/ui/PageHeader.svelte';

	type TLine = { readonly name: string; readonly price: string; readonly quantity: number };

	const INITIAL_LINES: readonly TLine[] = [{ name: 'Caderno', price: '19.90', quantity: 3 }, { name: 'Caneta', price: '4.35', quantity: 10 }, { name: 'Mochila', price: '129.99', quantity: 1 }, { name: 'Régua', price: '0.10', quantity: 3 }];
	const MONEY_SCALE = 2;
	const PEOPLE = ['Ana', 'Bruno', 'Carla'];
	const CURRENCY = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
	const CODE = "Decimal.parse('0.1').add('0.2').toString()   // \"0.3\"\n0.1 + 0.2                                   // 0.30000000000000004\nDecimal.allocate(total, [1, 1, 1], 2)";

	const readAmount = (text: string) => {
		const amount = Decimal.tryParse(text.trim().replace(',', '.'));
		return amount === undefined || amount.lessThan(0) ? undefined : amount;
	};

	const money = (amount: Decimal) => CURRENCY.format(amount.toNumber());

	let lines = $state<readonly TLine[]>(INITIAL_LINES);
	let discount = $state('7.5');

	const invalidPrices = $derived(lines.filter((line) => readAmount(line.price) === undefined).map((line) => line.name));
	const invalidDiscount = $derived(readAmount(discount) === undefined);
	const result = $derived.by(() => {
		const exactSubtotal = Decimal.sum(lines.map((line) => (readAmount(line.price) ?? Decimal.from(0)).multiply(line.quantity)));
		const percentage = readAmount(discount) ?? Decimal.from(0);
		const exactDiscount = exactSubtotal.multiply(percentage).divide(100, MONEY_SCALE + 2);
		const exactTotal = exactSubtotal.subtract(exactDiscount).toScale(MONEY_SCALE);
		const floatOf = (text: string) => readAmount(text)?.toNumber() ?? 0;
		const floatSubtotal = lines.reduce((sum, line) => sum + floatOf(line.price) * line.quantity, 0);
		const floatTotal = floatSubtotal - (floatSubtotal * floatOf(discount)) / 100;
		const shares = Decimal.allocate(exactTotal, PEOPLE.map(() => 1), MONEY_SCALE);
		return { exactSubtotal, exactDiscount, exactTotal, floatTotal, shares };
	});
	const sharesTotal = $derived(Decimal.sum(result.shares));

	function changePrice(position: number, price: string) {
		lines = lines.map((line, index) => (index === position ? { ...line, price } : line));
	}

	function changeQuantity(position: number, text: string) {
		lines = lines.map((line, index) => (index === position ? { ...line, quantity: Math.max(0, Math.trunc(Number(text) || 0)) } : line));
	}
</script>

<div class="page">
	<PageHeader title="Dinheiro exato" summary="O número comum do JavaScript erra contas simples (0,1 + 0,2). O Decimal calcula em base 10, com arredondamento explícito e divisão sem perder centavos." />
	<div class="card">
		{#each lines as line, position (line.name)}
			{@const priceInvalid = readAmount(line.price) === undefined}
			<div class="row" style="gap: 8px">
				<span class="grow">{line.name}</span>
				<input class="field" style="width: 90px" inputmode="decimal" aria-invalid={priceInvalid} aria-label="Preço de {line.name}" style:border-color={priceInvalid ? 'var(--danger)' : undefined} value={line.price} oninput={(event) => changePrice(position, event.currentTarget.value)} />
				<span class="muted small">×</span>
				<input class="field" style="width: 60px" inputmode="numeric" aria-label="Quantidade de {line.name}" value={line.quantity} oninput={(event) => changeQuantity(position, event.currentTarget.value)} />
			</div>
		{/each}
		<label class="row small">
			<span style="width: 120px">Desconto (%)</span>
			<input class="field" style="width: 90px" inputmode="decimal" aria-label="Desconto em porcentagem" aria-invalid={invalidDiscount} style:border-color={invalidDiscount ? 'var(--danger)' : undefined} bind:value={discount} />
		</label>
		{#if invalidPrices.length > 0 || invalidDiscount}
			<p class="small" role="alert" style="color: var(--danger)">
				{#if invalidPrices.length > 0}Preço inválido em {invalidPrices.join(', ')}: entra como zero.{/if}
				{#if invalidDiscount}Desconto inválido: entra como zero.{/if}
			</p>
		{/if}
	</div>
	<div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(180px, 1fr))">
		<div class="card stat"><span class="muted small">Decimal (exato)</span><strong class="mono">{money(result.exactTotal)}</strong></div>
		<div class="card stat"><span class="muted small">Number (ponto flutuante)</span><strong class="mono">R$ {result.floatTotal}</strong></div>
		<div class="card stat"><span class="muted small">Subtotal / desconto</span><strong class="mono" style="font-size: 15px">{money(result.exactSubtotal)} / {money(result.exactDiscount)}</strong></div>
	</div>
	<div class="card">
		<h3>Dividir a conta em {PEOPLE.length} sem perder centavo (Decimal.allocate)</h3>
		<div class="row">
			{#each result.shares as share, index (index)}
				<span class="badge">{PEOPLE[index]}: {money(share)}</span>
			{/each}
			<span class="badge" data-tone="success">soma: {money(sharesTotal)}</span>
		</div>
	</div>
	<pre class="code">{CODE}</pre>
</div>
