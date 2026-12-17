import type { Component } from 'svelte'
import Ajuda from './ajuda/Ajuda.svelte'
import Busca from './busca/Busca.svelte'
import Calendario from './calendario/Calendario.svelte'
import Concorrencia from './concorrencia/Concorrencia.svelte'
import Configuracoes from './configuracoes/Configuracoes.svelte'
import Controles from './controles/Controles.svelte'
import Dinheiro from './dinheiro/Dinheiro.svelte'
import Formulario from './formulario/Formulario.svelte'
import Historico from './historico/Historico.svelte'
import Janelas from './janelas/Janelas.svelte'
import Mascaras from './mascaras/Mascaras.svelte'
import Relogio from './relogio/Relogio.svelte'
import Temas from './temas/Temas.svelte'
import Vitrine from './vitrine/Vitrine.svelte'

export const APP_COMPONENTS = new Map<string, Component>([
	['vitrine', Vitrine],
	['controles', Controles],
	['formulario', Formulario],
	['mascaras', Mascaras],
	['busca', Busca],
	['historico', Historico],
	['dinheiro', Dinheiro],
	['concorrencia', Concorrencia],
	['janelas', Janelas],
	['temas', Temas],
	['ajuda', Ajuda],
	['configuracoes', Configuracoes],
	['calendario', Calendario],
	['relogio', Relogio],
])
