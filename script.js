let adicionaisDisponiveis = JSON.parse(localStorage.getItem('adicionais')) || [
    { id: 1, nome: 'Carne Extra', preco: 5.00 },
    { id: 2, nome: 'Queijo Extra', preco: 3.00 },
    { id: 3, nome: 'Bacon', preco: 4.00 },
    { id: 4, nome: 'Ovo', preco: 2.00 },
    { id: 5, nome: 'Molho Caseiro', preco: 1.50 },
    { id: 6, nome: 'Geleia de Uva', preco: 2.50 }
];

// CARRINHO
let carrinho = [];
let hamburguerAtual = null;
let precoBaseAtual = 0;

// VERIFICAR HORÁRIO DE FUNCIONAMENTO
function verificarHorario() {
    const agora = new Date();
    const hora = agora.getHours();
    const minuto = agora.getMinutes();
    const horarioAtual = hora + (minuto / 60);

    const horario = JSON.parse(localStorage.getItem('horarioFuncionamento')) || { abertura: '18:00', fechamento: '23:00' };
    const [horaAbertura, minutoAbertura] = horario.abertura.split(':').map(Number);
    const [horaFechamento, minutoFechamento] = horario.fechamento.split(':').map(Number);

    const abertura = horaAbertura + (minutoAbertura / 60);
    const fechamento = horaFechamento + (minutoFechamento / 60);

    const statusLoja = document.getElementById('statusLoja');
    const texto = statusLoja.querySelector('.texto');

    if (horarioAtual >= abertura && horarioAtual < fechamento) {
        statusLoja.className = 'status-loja aberto';
        texto.textContent = 'ABERTO AGORA - Faça seu pedido!';
    } else {
        statusLoja.className = 'status-loja fechado';
        texto.textContent = `FECHADO - Abre às ${horario.abertura}`;
    }
}

// ABRIR MODAL
function abrirModal(nome, preco) {
    hamburguerAtual = nome;
    precoBaseAtual = preco;

    document.getElementById('nomeHamburguer').textContent = `Personalizar ${nome}`;
    document.getElementById('precoTotal').textContent = `R$ ${preco.toFixed(2)}`;
    document.getElementById('observacoes').value = '';

    // Carregar adicionais dinamicamente
    const lista = document.getElementById('listaAdicionais');
    lista.innerHTML = '';

    // Recarregar do localStorage para pegar atualizações
    adicionaisDisponiveis = JSON.parse(localStorage.getItem('adicionais')) || adicionaisDisponiveis;

    adicionaisDisponiveis.forEach(adicional => {
        const item = document.createElement('div');
        item.className = 'item-adicional';
        item.innerHTML = `
            <label>
                <input type="checkbox" value="${adicional.id}" data-preco="${adicional.preco}" onchange="atualizarTotal()">
                <span>${adicional.nome}</span>
            </label>
            <span class="preco-adicional">+ R$ ${adicional.preco.toFixed(2)}</span>
        `;
        lista.appendChild(item);
    });

    document.getElementById('modalPersonalizar').classList.add('ativo');
}

// FECHAR MODAL
function fecharModal() {
    document.getElementById('modalPersonalizar').classList.remove('ativo');
}

// ATUALIZAR TOTAL
function atualizarTotal() {
    let total = precoBaseAtual;
    const checkboxes = document.querySelectorAll('#listaAdicionais input[type="checkbox"]:checked');

    checkboxes.forEach(checkbox => {
        total += parseFloat(checkbox.dataset.preco);
    });

    document.getElementById('precoTotal').textContent = `R$ ${total.toFixed(2)}`;
}

// ADICIONAR AO CARRINHO
function adicionarAoCarrinho() {
    const checkboxes = document.querySelectorAll('#listaAdicionais input[type="checkbox"]:checked');
    const adicionaisSelecionados = [];
    let precoAdicionais = 0;

    checkboxes.forEach(checkbox => {
        const adicional = adicionaisDisponiveis.find(a => a.id == checkbox.value);
        if (adicional) {
            adicionaisSelecionados.push(adicional);
            precoAdicionais += adicional.preco;
        }
    });

    const item = {
        id: Date.now(),
        hamburguer: hamburguerAtual,
        precoBase: precoBaseAtual,
        adicionais: adicionaisSelecionados,
        precoTotal: precoBaseAtual + precoAdicionais,
        observacoes: document.getElementById('observacoes').value
    };

    carrinho.push(item);
    atualizarCarrinho();
    fecharModal();

    // Abrir carrinho automaticamente
    abrirCarrinho();
}

// ATUALIZAR CARRINHO
function atualizarCarrinho() {
    const container = document.getElementById('itensCarrinho');
    container.innerHTML = '';
    let total = 0;

    carrinho.forEach(item => {
        total += item.precoTotal;

        const div = document.createElement('div');
        div.className = 'item-carrinho';

        let adicionaisTexto = '';
        if (item.adicionais.length > 0) {
            adicionaisTexto = `<div class="adicionais-item">+ ${item.adicionais.map(a => a.nome).join(', ')}</div>`;
        }

        let observacoesTexto = '';
        if (item.observacoes) {
            observacoesTexto = `<div style="font-size: 12px; color: #999; margin-top: 5px;">Obs: ${item.observacoes}</div>`;
        }

        div.innerHTML = `
            <h4>${item.hamburguer}</h4>
            ${adicionaisTexto}
            ${observacoesTexto}
            <div class="preco-item">R$ ${item.precoTotal.toFixed(2)}</div>
            <button onclick="removerItem(${item.id})" class="btn-remover-item">
                <i class="fas fa-trash"></i> Remover
            </button>
        `;

        container.appendChild(div);
    });

    document.getElementById('totalCarrinho').textContent = `R$ ${total.toFixed(2)}`;
    document.getElementById('contadorCarrinho').textContent = carrinho.length;
}

// REMOVER ITEM
function removerItem(id) {
    carrinho = carrinho.filter(item => item.id !== id);
    atualizarCarrinho();
}

// ABRIR CARRINHO
function abrirCarrinho() {
    document.getElementById('carrinho').classList.add('ativo');
}

// FECHAR CARRINHO
function fecharCarrinho() {
    document.getElementById('carrinho').classList.remove('ativo');
}

// FINALIZAR PEDIDO
function finalizarPedido() {
    if (carrinho.length === 0) {
        alert('Seu carrinho está vazio!');
        return;
    }

    const nome = document.getElementById('nomeCliente').value;
    const telefone = document.getElementById('telefoneCliente').value;
    const tipoEntrega = document.getElementById('tipoEntrega').value;
    const endereco = document.getElementById('enderecoCliente').value;

    if (!nome || !telefone) {
        alert('Por favor, preencha seu nome e telefone!');
        return;
    }

    if (tipoEntrega === 'entrega' && !endereco) {
        alert('Por favor, informe o endereço de entrega!');
        return;
    }

    // Montar mensagem
    let mensagem = `🍔 *NOVO PEDIDO - SAKE HAMBURGUERIA*\\n\\n`;
    mensagem += `👤 *Cliente:* ${nome}\\n`;
    mensagem += `📞 *Telefone:* ${telefone}\\n`;
    mensagem += `🚚 *Entrega:* ${tipoEntrega === 'retirada' ? 'Retirada no Local' : 'Delivery'}\\n`;

    if (tipoEntrega === 'entrega') {
        mensagem += `📍 *Endereço:* ${endereco}\\n`;
    }

    `\\n*ITENS DO PEDIDO:*\\n`;

    let total = 0;
    carrinho.forEach((item, index) => {
        mensagem += `\\n${index + 1}. *${item.hamburguer}*\\n`;
        if (item.adicionais.length > 0) {
            mensagem += `   Adicionais: ${item.adicionais.map(a => a.nome).join(', ')}\\n`;
        }
        if (item.observacoes) {
            mensagem += `   Obs: ${item.observacoes}\\n`;
        }
        mensagem += `   R$ ${item.precoTotal.toFixed(2)}\\n`;
        total += item.precoTotal;
    });

    mensagem += `\\n💰 *TOTAL:* R$ ${total.toFixed(2)}`;

    // Pegar número do WhatsApp salvo no admin
    const numeroWhatsApp = localStorage.getItem('whatsAppEstabelecimento') || '5586998233667';

    // Abrir WhatsApp
    window.open(`https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensagem)}`, '_blank');

    // Limpar carrinho
    carrinho = [];
    atualizarCarrinho();
    fecharCarrinho();

    // Limpar dados do cliente
    document.getElementById('nomeCliente').value = '';
    document.getElementById('telefoneCliente').value = '';
    document.getElementById('enderecoCliente').value = '';
}

// INICIALIZAR
window.onload = function () {
    verificarHorario();
    setInterval(verificarHorario, 60000); // Verifica a cada minuto
};

// Fechar modal ao clicar fora
document.getElementById('modalPersonalizar').addEventListener('click', function (e) {
    if (e.target === this) {
        fecharModal();
    }
});


