import type { Component } from 'svelte';
import Ajuda from './ajuda/Ajuda.svelte';
import Busca from './busca/Busca.svelte';
import Calendario from './calendario/Calendario.svelte';
import Concorrencia from './concorrencia/Concorrencia.svelte';
import Configuracoes from './configuracoes/Configuracoes.svelte';
import Controles from './controles/Controles.svelte';
import Dinheiro from './dinheiro/Dinheiro.svelte';
import Equalizador from './equalizador/Equalizador.svelte';
import Formulario from './formulario/Formulario.svelte';
import Historico from './historico/Historico.svelte';
import Janelas from './janelas/Janelas.svelte';
import Mascaras from './mascaras/Mascaras.svelte';
import Monitor from './monitor/Monitor.svelte';
import Navegador from './navegador/Navegador.svelte';
import Criador from './criador/Criador.svelte';
import Relogio from './relogio/Relogio.svelte';
import Temas from './temas/Temas.svelte';
import Vitrine from './vitrine/Vitrine.svelte';
import Feedback from './feedback/Feedback.svelte';
import Virtual from './virtual/Virtual.svelte';
import PapelDeParede from './papel-de-parede/PapelDeParede.svelte';
import Graficos from './graficos/Graficos.svelte';
import Vida from './vida/Vida.svelte';
import Visualizador from './visualizador/Visualizador.svelte';
import Arquivos from './arquivos/Arquivos.svelte';
import BlocoDeNotas from './bloco-de-notas/BlocoDeNotas.svelte';
import Biblioteca from './biblioteca/Biblioteca.svelte';
import Tabela from './tabela/Tabela.svelte';
import Calculadora from './calculadora/Calculadora.svelte';
import Camera from './camera/Camera.svelte';
import Imagens from './imagens/Imagens.svelte';
import Terminal from './terminal/Terminal.svelte';

export const APP_COMPONENTS = new Map<string, Component<any>>([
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
	['monitor', Monitor],
	['navegador', Navegador],
	['criador', Criador],
	['equalizador', Equalizador],
	['feedback', Feedback],
	['lista-virtual', Virtual],
	['papel-de-parede', PapelDeParede],
	['graficos', Graficos],
	['vida', Vida],
	['visualizador', Visualizador],
	['arquivos', Arquivos],
	['bloco-de-notas', BlocoDeNotas],
	['biblioteca', Biblioteca],
	['calculadora', Calculadora],
	['tabela', Tabela],
	['camera', Camera],
	['imagens', Imagens],
	['terminal', Terminal]
]);
