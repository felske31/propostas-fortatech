// ==========================================================================
// FORTA TECH - GERADOR DE PROPOSTAS COMERCIAIS
// Aplicação Reativa de Criação e Renderização
// ==========================================================================

// Estado da Aplicação
let state = {
  client: JSON.parse(JSON.stringify(DEFAULT_CONFIG.client)),
  proposal: JSON.parse(JSON.stringify(DEFAULT_CONFIG.proposal)),
  terms: JSON.parse(JSON.stringify(DEFAULT_CONFIG.terms)),
  company: JSON.parse(JSON.stringify(DEFAULT_CONFIG.company)),
  catalog: DEFAULT_CATALOG.filter(p => p.selected).map(p => JSON.parse(JSON.stringify(p))),
  services: JSON.parse(JSON.stringify(DEFAULT_SERVICES))
};

// Formatação Monetária BRL
function formatBRL(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2
  }).format(value || 0);
}

// Formatação de Data em Português Extenso
function formatDateExtenso(dateStr) {
  if (!dateStr) return '';
  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  // Caso YYYY-MM-DD
  if (dateStr.includes('-')) {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parts[0];
      const monthIdx = parseInt(parts[1], 10) - 1;
      const month = months[monthIdx] || parts[1];
      const day = parseInt(parts[2], 10);
      return `${day} de ${month} de ${year}`;
    }
  }

  // Caso DD/MM/YYYY
  if (dateStr.includes('/')) {
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const monthIdx = parseInt(parts[1], 10) - 1;
      const month = months[monthIdx] || parts[1];
      const year = parts[2];
      return `${day} de ${month} de ${year}`;
    }
  }

  return dateStr;
}

// Inicialização da Aplicação
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initFormBindings();
  renderProductsEditor();
  renderServicesEditor();
  renderProposalDocument();
  initGlobalActions();
  initCatalogModal();
  initMobileNavigation();
  initV2AuthAndProposals();
});

// Navegação Mobile (Alternar entre Editar e Visualizar Proposta)
function initMobileNavigation() {
  const btnEdit = document.getElementById('btn-mobile-edit');
  const btnPreview = document.getElementById('btn-mobile-preview');
  const btnPrintMobile = document.getElementById('btn-mobile-print-action');

  if (btnEdit && btnPreview) {
    btnEdit.addEventListener('click', () => {
      btnEdit.classList.add('active');
      btnPreview.classList.remove('active');
      document.body.classList.remove('mobile-viewing-preview');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    btnPreview.addEventListener('click', () => {
      btnPreview.classList.add('active');
      btnEdit.classList.remove('active');
      document.body.classList.add('mobile-viewing-preview');
      renderProposalDocument();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (btnPrintMobile) {
    btnPrintMobile.addEventListener('click', () => {
      document.body.classList.remove('print-desktop-mode');
      document.body.classList.add('print-mobile-mode');
      window.print();
    });
  }
}

// Navegação por Abas no Formulário
function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.form-section').forEach(s => s.classList.remove('active'));
      
      btn.classList.add('active');
      const targetId = btn.getAttribute('data-tab');
      const targetSection = document.getElementById(targetId);
      if (targetSection) targetSection.classList.add('active');
    });
  });
}

// Binds dos Campos Básicos
function initFormBindings() {
  // Cliente
  bindInput('client-name', val => { state.client.name = val; });
  bindInput('client-branch', val => { state.client.branch = val; });
  bindInput('client-cnpj', val => { state.client.cnpj = val; });
  bindInput('client-city', val => { state.client.city = val; });
  bindInput('client-contact', val => { state.client.contactPerson = val; });
  bindInput('client-phone', val => { state.client.phone = val; });
  bindInput('client-email', val => { state.client.email = val; });

  // Proposta Metadados
  bindInput('prop-main-title', val => { state.proposal.mainTitle = val; });
  bindInput('client-prefix', val => { state.proposal.clientPrefix = val; });
  bindInput('prop-number', val => { state.proposal.number = val; });
  bindInput('prop-date', val => { 
    state.proposal.date = val; 
    state.proposal.formattedDateDisplay = formatDateExtenso(val);
  });
  bindInput('prop-validity', val => { state.proposal.validityDays = val; });
  bindInput('prop-discount-campaign', val => { state.proposal.discountCampaignName = val; });
  bindInput('prop-seller-name', val => { state.proposal.sellerName = val; });
  bindInput('prop-seller-phone', val => { state.proposal.sellerPhone = val; });
  bindInput('prop-seller-email', val => { state.proposal.sellerEmail = val; });

  // Condições & Termos
  bindInput('term-payment', val => { state.terms.payment = val; });
  bindInput('term-installments', val => { state.terms.installments = val; });
  bindInput('term-shipping', val => { state.terms.shipping = val; });
  bindInput('term-delivery', val => { state.terms.deliveryTime = val; });
  bindInput('term-warranty', val => { state.terms.warranty = val; });
  bindInput('term-backup', val => { state.terms.backupMachine = val; });
  bindInput('term-taxes', val => { state.terms.taxes = val; });
  bindInput('term-support', val => { state.terms.technicalSupport = val; });
  bindInput('term-training', val => { state.terms.training = val; });

  // Empresa Emissora
  bindInput('company-name', val => { state.company.name = val; });
  bindInput('company-slogan', val => { state.company.slogan = val; });
  bindInput('company-address', val => { state.company.address = val; });
  bindInput('company-city-state-zip', val => { state.company.cityStateZip = val; });
  bindInput('company-phone', val => { state.company.phone = val; });
  bindInput('company-email', val => { state.company.email = val; });
  bindInput('company-website', val => { state.company.website = val; });

  // Parcelamento no Valor
  bindCheckbox('toggle-installments', val => { 
    state.proposal.enableInstallments = val; 
    const container = document.getElementById('installment-fields-container');
    if (container) container.style.display = val ? 'block' : 'none';
  });
  bindInput('prop-installment-count', val => { state.proposal.installmentCount = parseInt(val, 10) || 12; });
  bindInput('prop-installment-val', val => { state.proposal.installmentValue = parseFloat(val) || 0; });
  bindInput('prop-installment-desc', val => { state.proposal.installmentDesc = val; });
  bindInput('prop-installment-custom', val => { state.proposal.installmentCustomText = val; });

  // DIFAL (Diferencial de Alíquota de ICMS)
  bindCheckbox('toggle-difal', val => {
    state.proposal.enableDifal = val;
    const container = document.getElementById('difal-fields-container');
    if (container) container.style.display = val ? 'block' : 'none';
    updateDifalTermsBadge();
  });
  bindInput('prop-difal-mode', val => {
    state.proposal.difalMode = val;
    updateDifalTermsBadge();
  });
  bindInput('prop-difal-val', val => {
    state.proposal.difalValue = parseFloat(val) || 0;
    updateDifalTermsBadge();
  });
  bindInput('prop-difal-rate', val => {
    state.proposal.difalRate = parseFloat(val) || 0;
    updateDifalTermsBadge();
  });
  bindInput('prop-difal-uf', val => {
    state.proposal.difalUF = val;
    updateDifalTermsBadge();
  });
  bindInput('prop-difal-desc', val => {
    state.proposal.difalDesc = val;
    updateDifalTermsBadge();
  });
  bindCheckbox('toggle-difal-table', val => {
    state.proposal.difalShowInTable = val;
  });

  // Flags
  bindCheckbox('toggle-specs', val => { state.proposal.includeTechnicalSheets = val; });
  bindCheckbox('toggle-terms', val => { state.proposal.includeTermsAndPayment = val; });

  // Preenchimento inicial dos inputs
  populateFormFields();
}

function bindInput(id, callback) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('input', (e) => {
    callback(e.target.value);
    renderProposalDocument();
  });
}

function bindCheckbox(id, callback) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('change', (e) => {
    callback(e.target.checked);
    renderProposalDocument();
  });
}

function populateFormFields() {
  setVal('client-name', state.client.name);
  setVal('client-branch', state.client.branch);
  setVal('client-cnpj', state.client.cnpj);
  setVal('client-city', state.client.city);
  setVal('client-contact', state.client.contactPerson || '');
  setVal('client-phone', state.client.phone || '');
  setVal('client-email', state.client.email || '');

  setVal('prop-main-title', state.proposal.mainTitle || 'PROPOSTA COMERCIAL');
  setVal('client-prefix', state.proposal.clientPrefix || 'Para:');
  setVal('prop-number', state.proposal.number);
  setVal('prop-date', state.proposal.date);
  setVal('prop-validity', state.proposal.validityDays);
  setVal('prop-discount-campaign', state.proposal.discountCampaignName);
  setVal('prop-seller-name', state.proposal.sellerName);
  setVal('prop-seller-phone', state.proposal.sellerPhone);
  setVal('prop-seller-email', state.proposal.sellerEmail);

  setVal('term-payment', state.terms.payment);
  setVal('term-installments', state.terms.installments);
  setVal('term-shipping', state.terms.shipping);
  setVal('term-delivery', state.terms.deliveryTime);
  setVal('term-warranty', state.terms.warranty);
  setVal('term-backup', state.terms.backupMachine);
  setVal('term-taxes', state.terms.taxes);
  setVal('term-support', state.terms.technicalSupport);
  setVal('term-training', state.terms.training || 'A Forta Tech possui técnicos especializados para realizar capacitações presenciais em São Bernardo do Campo ou no formato EAD com material gravado permanente.');

  // Empresa Emissora
  setVal('company-name', state.company.name || 'FORTA TECH');
  setVal('company-slogan', state.company.slogan || 'Inovação, Alta Precisão e Produtividade para a sua Oficina');
  setVal('company-address', state.company.address || 'R. Baffin, 32 - Jardim do Mar');
  setVal('company-city-state-zip', state.company.cityStateZip || 'São Bernardo do Campo - SP, 09750-620');
  setVal('company-phone', state.company.phone || '+55 41 98508-1076');
  setVal('company-email', state.company.email || 'regional2.tech@grupoforta.com.br');
  setVal('company-website', state.company.website || 'www.fortatech.com.br');

  setCheck('toggle-specs', state.proposal.includeTechnicalSheets);
  setCheck('toggle-terms', state.proposal.includeTermsAndPayment);

  // Parcelamento
  setCheck('toggle-installments', state.proposal.enableInstallments);
  setVal('prop-installment-count', state.proposal.installmentCount || 12);
  setVal('prop-installment-val', state.proposal.installmentValue > 0 ? state.proposal.installmentValue : '');
  setVal('prop-installment-desc', state.proposal.installmentDesc || '');
  setVal('prop-installment-custom', state.proposal.installmentCustomText || '');

  const instContainer = document.getElementById('installment-fields-container');
  if (instContainer) {
    instContainer.style.display = state.proposal.enableInstallments ? 'block' : 'none';
  }

  // DIFAL
  setCheck('toggle-difal', state.proposal.enableDifal || false);
  setVal('prop-difal-mode', state.proposal.difalMode || 'added');
  setVal('prop-difal-val', state.proposal.difalValue > 0 ? state.proposal.difalValue : '');
  setVal('prop-difal-rate', state.proposal.difalRate > 0 ? state.proposal.difalRate : '');
  setVal('prop-difal-uf', state.proposal.difalUF || '');
  setVal('prop-difal-desc', state.proposal.difalDesc || '');
  setCheck('toggle-difal-table', state.proposal.difalShowInTable || false);

  const difalContainer = document.getElementById('difal-fields-container');
  if (difalContainer) {
    difalContainer.style.display = state.proposal.enableDifal ? 'block' : 'none';
  }

  updateDifalTermsBadge();
}

function updateDifalTermsBadge() {
  const box = document.getElementById('terms-difal-summary-box');
  const text = document.getElementById('terms-difal-summary-text');
  if (!box || !text) return;
  if (!state.proposal.enableDifal) {
    box.style.display = 'none';
    return;
  }
  box.style.display = 'block';
  const totals = calculateTotals();
  const modeLabel = state.proposal.difalMode === 'added' 
    ? 'Somado ao Total (+ R$)' 
    : (state.proposal.difalMode === 'client' ? 'Por Conta do Comprador (Informativo)' : 'Já incluso no Preço');
  const valStr = totals.difalAmount > 0 ? formatBRL(totals.difalAmount) : 'R$ 0,00';
  const ufStr = state.proposal.difalUF ? ` [Destino: ${state.proposal.difalUF.toUpperCase()}]` : '';
  text.innerHTML = `<strong>${valStr}</strong> (${modeLabel})${ufStr}`;
}

function setVal(id, val) {
  const el = document.getElementById(id);
  if (el && val !== undefined) el.value = val;
}

function setCheck(id, val) {
  const el = document.getElementById(id);
  if (el && val !== undefined) el.checked = !!val;
}

// Renderizar lista de edição dos Equipamentos do Catálogo
function renderProductsEditor() {
  const container = document.getElementById('products-editor-list');
  if (!container) return;

  if (!state.catalog || state.catalog.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 30px 15px; background: rgba(255,255,255,0.02); border: 1px dashed rgba(255,255,255,0.15); border-radius: 8px; color: #94a3b8;">
        <div style="font-weight: 600; color: #f8fafc; margin-bottom: 6px;">Nenhum equipamento na proposta</div>
        <div style="font-size: 0.8rem; margin-bottom: 12px;">Clique no botão "+ Adicionar do Catálogo Oficial" acima para escolher os produtos.</div>
      </div>
    `;
    return;
  }

  container.innerHTML = state.catalog.map((prod, index) => {
    let thumbSrc = prod.image || '';
    let thumbCdn = '';
    if (typeof EQUIPMENT_REAL_IMAGES !== 'undefined') {
      for (const key of Object.keys(EQUIPMENT_REAL_IMAGES)) {
        const entry = EQUIPMENT_REAL_IMAGES[key];
        if (entry) {
          if (!thumbSrc && (entry.id === prod.id || key.toLowerCase() === ('' + prod.id).replace(/[-_]/g, '').toLowerCase())) {
            thumbSrc = entry.local || entry.cdn;
          }
          if (entry.local === thumbSrc && entry.cdn && entry.cdn !== thumbSrc) {
            thumbCdn = entry.cdn;
            break;
          }
        }
      }
    }

    const isDrawerOpen = !!prod._isDrawerOpen;
    const featuresText = (prod.features || []).join('\n');
    const specsText = (prod.specs || []).map(s => `${s.label} = ${s.value}`).join('\n');

    return `
    <div class="item-card-edit ${prod.selected ? 'active' : ''}" data-index="${index}">
      <div class="item-card-header" style="display: flex; align-items: center; justify-content: space-between;">
        <div class="item-toggle-wrap" style="display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0;">
          <label class="switch" style="flex-shrink: 0;">
            <input type="checkbox" class="prod-toggle" data-index="${index}" ${prod.selected ? 'checked' : ''}>
            <span class="slider"></span>
          </label>
          ${thumbSrc ? `<img src="${thumbSrc}" ${thumbCdn ? `data-cdn="${thumbCdn}" onerror="if(this.dataset.cdn && this.src !== this.dataset.cdn){this.src=this.dataset.cdn;}"` : ''} alt="${prod.name}" style="width: 44px; height: 44px; object-fit: contain; background: #131722; border-radius: 6px; border: 1px solid #232838; padding: 2px; flex-shrink: 0;">` : ''}
          <div style="min-width: 0; flex: 1;">
            <div class="item-title-edit" title="${prod.name}">${prod.name}</div>
            <span class="item-tag">${prod.category}</span>
          </div>
        </div>
        <button class="remove-custom-prod" data-index="${index}" title="Remover este equipamento da proposta">✕</button>
      </div>

      <div class="item-fields-grid">
        <div class="form-group">
          <label>Qtd</label>
          <input type="number" min="1" class="prod-qty" data-index="${index}" value="${prod.quantity || 1}">
        </div>
        <div class="form-group">
          <label>Preço Unitário (R$)</label>
          <input type="number" step="10" class="prod-price" data-index="${index}" value="${prod.defaultPrice}">
        </div>
        <div class="form-group">
          <label>Desconto Unitário (R$)</label>
          <input type="number" step="10" class="prod-discount" data-index="${index}" value="${prod.defaultDiscount || 0}">
        </div>
        <div class="form-group">
          <label>Total Item Líquido</label>
          <input type="text" disabled value="${formatBRL((prod.defaultPrice - (prod.defaultDiscount || 0)) * (prod.quantity || 1))}">
        </div>
      </div>

      <!-- BOTÃO SUBMENU: EDITAR INFORMAÇÕES DO ITEM -->
      <div style="margin-top: 12px; border-top: 1px dashed rgba(255,255,255,0.08); padding-top: 10px;">
        <button class="btn-toggle-drawer" data-index="${index}" style="width: 100%; background: ${isDrawerOpen ? 'rgba(229,9,20,0.15)' : 'rgba(255,255,255,0.04)'}; border: 1px solid ${isDrawerOpen ? 'rgba(229,9,20,0.4)' : 'rgba(255,255,255,0.1)'}; color: ${isDrawerOpen ? '#ff4d58' : '#cbd5e1'}; font-size: 0.78rem; font-weight: 700; padding: 7px 12px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: space-between; transition: all 0.2s;">
          <span style="display: flex; align-items: center; gap: 6px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 20h9"></path>
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
            </svg>
            Editar Ficha Técnica & Informações
          </span>
          <span class="drawer-arrow-icon" style="font-size: 0.75rem;">${isDrawerOpen ? '▲' : '▼'}</span>
        </button>

        <!-- GAVETA EXPANSÍVEL DE EDIÇÃO -->
        <div class="item-details-drawer" id="drawer-${index}" style="display: ${isDrawerOpen ? 'block' : 'none'}; margin-top: 12px; background: #0b0d13; border: 1px solid #232a3d; border-radius: 8px; padding: 14px;">
          
          <div class="form-group" style="margin-bottom: 10px;">
            <label style="font-size: 0.75rem; color: #94a3b8;">Nome do Equipamento na Proposta</label>
            <input type="text" class="prod-edit-name" data-index="${index}" value="${prod.name}">
          </div>

          <div class="form-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px;">
            <div class="form-group" style="margin-bottom: 0;">
              <label style="font-size: 0.75rem; color: #94a3b8;">Slogan / Tagline</label>
              <input type="text" class="prod-edit-tagline" data-index="${index}" value="${prod.tagline || ''}" placeholder="Ex: Alta Precisão Operacional">
            </div>
            <div class="form-group" style="margin-bottom: 0;">
              <label style="font-size: 0.75rem; color: #94a3b8;">Selo / Badge</label>
              <input type="text" class="prod-edit-badge" data-index="${index}" value="${prod.badge || ''}" placeholder="Ex: Homologada Volvo">
            </div>
          </div>

          <div class="form-group" style="margin-bottom: 10px;">
            <label style="font-size: 0.75rem; color: #94a3b8;">Descrição Comercial na Proposta</label>
            <textarea class="prod-edit-desc" data-index="${index}" rows="3" style="font-size: 0.82rem; line-height: 1.4;">${prod.description || ''}</textarea>
          </div>

          <div class="form-group" style="margin-bottom: 10px;">
            <label style="font-size: 0.75rem; color: #94a3b8;">Diferenciais & Destaques (1 item por linha com ✓)</label>
            <textarea class="prod-edit-features" data-index="${index}" rows="3" style="font-size: 0.82rem; line-height: 1.4;" placeholder="Destaque 1&#10;Destaque 2">${featuresText}</textarea>
          </div>

          <div class="form-group" style="margin-bottom: 10px;">
            <label style="font-size: 0.75rem; color: #94a3b8;">Especificações Técnicas (Formato: Rótulo = Valor por linha)</label>
            <textarea class="prod-edit-specs" data-index="${index}" rows="3" style="font-size: 0.82rem; line-height: 1.4;" placeholder="Resolução = 4K Ultra HD&#10;Garantia = 12 Meses">${specsText}</textarea>
          </div>

          <!-- CAMPO E ANEXO DE IMAGEM DO COMPUTADOR -->
          <div class="form-group" style="margin-bottom: 0;">
            <label style="font-size: 0.75rem; color: #94a3b8; font-weight: 700; display: block; margin-bottom: 6px;">Foto do Equipamento na Proposta</label>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
                <label class="btn-attach-img" style="cursor: pointer; background: linear-gradient(135deg, rgba(229,9,20,0.2) 0%, rgba(229,9,20,0.08) 100%); border: 1px solid rgba(229,9,20,0.45); color: #ff4d58; padding: 8px 14px; border-radius: 6px; font-size: 0.8rem; font-weight: 700; display: inline-flex; align-items: center; gap: 6px; transition: all 0.2s; box-shadow: 0 2px 8px rgba(229,9,20,0.15);">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
                  </svg>
                  <span>📁 Anexar Imagem do Computador</span>
                  <input type="file" accept="image/*" class="prod-file-input" data-index="${index}" style="display: none;">
                </label>
                ${thumbSrc ? `
                  <button type="button" class="btn-remove-img" data-index="${index}" style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.15); color: #cbd5e1; padding: 7px 12px; border-radius: 6px; font-size: 0.75rem; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;">
                    ✕ Remover Foto
                  </button>
                ` : ''}
              </div>
              ${thumbSrc ? `
                <div style="display: flex; align-items: center; gap: 10px; background: rgba(0,0,0,0.35); padding: 6px 12px; border-radius: 6px; border: 1px solid #1f2536;">
                  <img src="${thumbSrc}" ${thumbCdn ? `data-cdn="${thumbCdn}" onerror="if(this.dataset.cdn && this.src !== this.dataset.cdn){this.src=this.dataset.cdn;}"` : ''} alt="Prévia" style="width: 48px; height: 48px; object-fit: contain; background: #131722; border-radius: 4px; border: 1px solid #283046; padding: 2px;">
                  <div style="font-size: 0.72rem; color: #22c55e; font-weight: 600;">✓ Imagem carregada e ativa na proposta</div>
                </div>
              ` : ''}
              <div style="margin-top: 2px;">
                <span style="font-size: 0.7rem; color: #64748b;">Ou digite uma URL / caminho web:</span>
                <input type="text" class="prod-edit-image" data-index="${index}" value="${(prod.image && !prod.image.startsWith('data:')) ? prod.image : ''}" placeholder="https://... ou images/foto.png" style="margin-top: 4px; font-size: 0.78rem;">
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  `;}).join('');

  // Listeners dos produtos
  container.querySelectorAll('.prod-toggle').forEach(el => {
    el.addEventListener('change', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.catalog[idx].selected = e.target.checked;
      const card = el.closest('.item-card-edit');
      if (card) {
        if (e.target.checked) card.classList.add('active');
        else card.classList.remove('active');
      }
      renderProposalDocument();
    });
  });

  container.querySelectorAll('.prod-qty').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.catalog[idx].quantity = parseInt(e.target.value, 10) || 1;
      renderProposalDocument();
    });
  });

  container.querySelectorAll('.prod-price').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.catalog[idx].defaultPrice = parseFloat(e.target.value) || 0;
      renderProposalDocument();
    });
  });

  container.querySelectorAll('.prod-discount').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.catalog[idx].defaultDiscount = parseFloat(e.target.value) || 0;
      renderProposalDocument();
    });
  });

  container.querySelectorAll('.remove-custom-prod').forEach(el => {
    el.addEventListener('click', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.catalog.splice(idx, 1);
      renderProductsEditor();
      renderProposalDocument();
    });
  });

  // Listeners do Submenu Expansível
  container.querySelectorAll('.btn-toggle-drawer').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const idx = btn.getAttribute('data-index');
      state.catalog[idx]._isDrawerOpen = !state.catalog[idx]._isDrawerOpen;
      renderProductsEditor();
    });
  });

  container.querySelectorAll('.prod-edit-name').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.catalog[idx].name = e.target.value;
      renderProposalDocument();
    });
  });

  container.querySelectorAll('.prod-edit-tagline').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.catalog[idx].tagline = e.target.value;
      renderProposalDocument();
    });
  });

  container.querySelectorAll('.prod-edit-badge').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.catalog[idx].badge = e.target.value;
      renderProposalDocument();
    });
  });

  container.querySelectorAll('.prod-edit-desc').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.catalog[idx].description = e.target.value;
      renderProposalDocument();
    });
  });

  container.querySelectorAll('.prod-edit-features').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.catalog[idx].features = e.target.value.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      renderProposalDocument();
    });
  });

  container.querySelectorAll('.prod-edit-specs').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-index');
      const lines = e.target.value.split('\n');
      const newSpecs = [];
      lines.forEach(line => {
        if (line.includes('=')) {
          const parts = line.split('=');
          newSpecs.push({
            label: parts[0].trim(),
            value: parts.slice(1).join('=').trim()
          });
        } else if (line.trim().length > 0) {
          newSpecs.push({
            label: "Item",
            value: line.trim()
          });
        }
      });
      state.catalog[idx].specs = newSpecs;
      renderProposalDocument();
    });
  });

  container.querySelectorAll('.prod-edit-image').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.catalog[idx].image = e.target.value.trim();
      renderProposalDocument();
    });
  });

  // Handler de Anexo de Imagem do Computador (FileReader Base64)
  container.querySelectorAll('.prod-file-input').forEach(input => {
    input.addEventListener('change', (e) => {
      const idx = e.target.getAttribute('data-index');
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function(evt) {
        state.catalog[idx].image = evt.target.result; // Armazena Base64 Data URL
        state.catalog[idx]._isDrawerOpen = true; // Mantém gaveta aberta
        renderProductsEditor();
        renderProposalDocument();
      };
      reader.readAsDataURL(file);
    });
  });

  // Handler de Remoção de Foto
  container.querySelectorAll('.btn-remove-img').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const idx = btn.getAttribute('data-index');
      state.catalog[idx].image = '';
      state.catalog[idx]._isDrawerOpen = true;
      renderProductsEditor();
      renderProposalDocument();
    });
  });
}

// Renderizar lista de edição dos Serviços (Frete, Montagem)
function renderServicesEditor() {
  const container = document.getElementById('services-editor-list');
  if (!container) return;

  container.innerHTML = state.services.map((srv, index) => `
    <div class="item-card-edit ${srv.selected ? 'active' : ''}" data-index="${index}">
      <div class="item-card-header" style="display: flex; align-items: center; justify-content: space-between;">
        <div class="item-toggle-wrap" style="display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0;">
          <label class="switch" style="flex-shrink: 0;">
            <input type="checkbox" class="srv-toggle" data-index="${index}" ${srv.selected ? 'checked' : ''}>
            <span class="slider"></span>
          </label>
          <input type="text" class="srv-name" data-index="${index}" value="${srv.name}" style="font-size: 0.88rem; font-weight: 700; color: #fff; background: transparent; border: 1px solid transparent; padding: 4px 6px; border-radius: 4px; width: 100%; transition: all 0.2s;" onfocus="this.style.background='#141824'; this.style.borderColor='#232b3d';" onblur="this.style.background='transparent'; this.style.borderColor='transparent';" title="Clique para editar o título do serviço">
        </div>
        <button class="remove-custom-service" data-index="${index}" style="background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); color: #ef4444; width: 26px; height: 26px; min-width: 26px; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: 700; cursor: pointer; padding: 0; transition: all 0.2s; flex-shrink: 0; margin-left: 8px;" title="Remover este serviço">✕</button>
      </div>

      <div class="form-group" style="margin-top: 8px; margin-bottom: 8px;">
        <label style="font-size: 0.75rem; color: #94a3b8;">Descrição / Transportadora / Detalhes</label>
        <input type="text" class="srv-desc" data-index="${index}" value="${srv.description || ''}" placeholder="Ex: Transporte com seguro de carga e descarregamento no local do cliente..." style="font-size: 0.8rem;">
      </div>

      <div class="item-fields-grid">
        <div class="form-group">
          <label>Valor (R$)</label>
          <input type="number" step="10" class="srv-price" data-index="${index}" value="${srv.price}">
        </div>
        <div class="form-group">
          <label>Desconto (R$)</label>
          <input type="number" step="10" class="srv-discount" data-index="${index}" value="${srv.discount || 0}">
        </div>
      </div>
    </div>
  `).join('');

  // Listeners dos serviços
  container.querySelectorAll('.srv-toggle').forEach(el => {
    el.addEventListener('change', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.services[idx].selected = e.target.checked;
      renderServicesEditor();
      renderProposalDocument();
    });
  });

  container.querySelectorAll('.remove-custom-service').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const idx = parseInt(btn.getAttribute('data-index'), 10);
      if (confirm(`Deseja remover o serviço "${state.services[idx].name}"?`)) {
        state.services.splice(idx, 1);
        renderServicesEditor();
        renderProposalDocument();
      }
    });
  });

  container.querySelectorAll('.srv-name').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.services[idx].name = e.target.value;
      renderProposalDocument();
    });
  });

  container.querySelectorAll('.srv-desc').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.services[idx].description = e.target.value;
      renderProposalDocument();
    });
  });

  container.querySelectorAll('.srv-price').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.services[idx].price = parseFloat(e.target.value) || 0;
      renderProposalDocument();
    });
  });

  container.querySelectorAll('.srv-discount').forEach(el => {
    el.addEventListener('input', (e) => {
      const idx = e.target.getAttribute('data-index');
      state.services[idx].discount = parseFloat(e.target.value) || 0;
      renderProposalDocument();
    });
  });
}

// Cálculo Totais da Proposta
function calculateTotals() {
  let subtotalOriginal = 0;
  let totalDiscounts = 0;
  let finalTotal = 0;

  state.catalog.filter(p => p.selected).forEach(p => {
    const qty = p.quantity || 1;
    const orig = p.defaultPrice * qty;
    const disc = (p.defaultDiscount || 0) * qty;
    subtotalOriginal += orig;
    totalDiscounts += disc;
    finalTotal += (orig - disc);
  });

  state.services.filter(s => s.selected).forEach(s => {
    const orig = s.price;
    const disc = s.discount || 0;
    subtotalOriginal += orig;
    totalDiscounts += disc;
    finalTotal += (orig - disc);
  });

  const productsAndServicesTotal = finalTotal;
  let difalAmount = 0;

  if (state.proposal.enableDifal) {
    if (state.proposal.difalValue && parseFloat(state.proposal.difalValue) > 0) {
      difalAmount = parseFloat(state.proposal.difalValue) || 0;
    } else if (state.proposal.difalRate && parseFloat(state.proposal.difalRate) > 0) {
      difalAmount = productsAndServicesTotal * (parseFloat(state.proposal.difalRate) / 100);
    }

    if (state.proposal.difalMode === 'added') {
      finalTotal += difalAmount;
    }
  }

  return {
    subtotalOriginal,
    totalDiscounts,
    finalTotal,
    productsAndServicesTotal,
    difalAmount
  };
}

// Fotos Reais Oficiais dos Equipamentos do Site Forta Tech
function getProductIllustration(prod) {
  let imgSrc = '';
  let cdnFallback = '';
  let label = (typeof prod === 'object' && prod.name) ? prod.name : "Equipamento Oficial Forta Tech";
  const id = (typeof prod === 'object' && prod.id) ? prod.id : prod;

  if (typeof prod === 'object' && prod.image) {
    imgSrc = prod.image;
  }

  // Busca inteligente de imagem e fallback CDN em EQUIPMENT_REAL_IMAGES
  if (typeof EQUIPMENT_REAL_IMAGES !== 'undefined') {
    for (const key of Object.keys(EQUIPMENT_REAL_IMAGES)) {
      const entry = EQUIPMENT_REAL_IMAGES[key];
      if (entry) {
        if (!imgSrc && (entry.id === id || key.toLowerCase() === ('' + id).replace(/[-_]/g, '').toLowerCase())) {
          imgSrc = entry.local || entry.cdn;
        }
        if (entry.local === imgSrc && entry.cdn && entry.cdn !== imgSrc) {
          cdnFallback = entry.cdn;
        }
      }
    }
  }

  if (imgSrc) {
    return `
      <div class="product-illustration-container">
        <img src="${imgSrc}" 
             ${cdnFallback ? `data-cdn="${cdnFallback}" onerror="if(this.dataset.cdn && this.src !== this.dataset.cdn){this.src=this.dataset.cdn;}"` : ''}
             alt="${label}" 
             class="product-illustration-img">
        <div class="product-illustration-badges">
          <span class="badge-orig">EQUIPAMENTO ORIGINAL FORTA TECH</span>
          <span class="badge-gar">GARANTIA DE FÁBRICA 12 MESES</span>
        </div>
      </div>
    `;
  }

  return `
    <div style="padding: 40px; text-align: center; background: #131722; border-radius: 8px;">
      <h3 style="color: var(--primary-red); font-size: 1.2rem;">${label.toUpperCase()}</h3>
    </div>
  `;
}

// Renderização do Logo Oficial Forta Tech
function getFortaLogoSvg(extraStyle = '') {
  const logoSrc = (typeof OFFICIAL_LOGO !== 'undefined' && OFFICIAL_LOGO.local) ? OFFICIAL_LOGO.local : 'images/forta_logo_official.png';
  const cdnLogo = (typeof OFFICIAL_LOGO !== 'undefined' && OFFICIAL_LOGO.cdn) ? OFFICIAL_LOGO.cdn : 'https://fortatech.com.br/cdn/shop/files/logo_forta_tech.png?v=1723114776&width=600';
  const fallbackB64 = (typeof OFFICIAL_LOGO !== 'undefined' && OFFICIAL_LOGO.base64) ? OFFICIAL_LOGO.base64 : '';

  return `
    <img src="${logoSrc}" 
         alt="Forta Tech" 
         class="forta-official-logo"
         onerror="if (this.src !== '${cdnLogo}') { this.src='${cdnLogo}'; } else if (this.src !== '${fallbackB64}' && '${fallbackB64}') { this.src='${fallbackB64}'; }"
         style="max-width: 100%; height: 100%; object-fit: contain; object-position: left center; display: block; ${extraStyle}">
  `;
}

// RENDERIZAÇÃO COMPLETA DO DOCUMENTO DA PROPOSTA
function renderProposalDocument() {
  const docContainer = document.getElementById('proposal-document');
  if (!docContainer) return;

  const totals = calculateTotals();
  const selectedProducts = state.catalog.filter(p => p.selected);
  const selectedServices = state.services.filter(s => s.selected);

  let html = '';

  // -------------------------------------------------------------
  // PÁGINA 1: CAPA CINEMATOGRÁFICA (Fiel à Página 1 do PDF)
  // -------------------------------------------------------------
  html += `
    <div class="doc-page page-cover">
      <div class="cover-bg-grid"></div>
      <div class="cover-accent-line"></div>

      <div class="cover-top">
        <div style="width: 340px; height: 65px; margin-bottom: 25px; display: flex; align-items: center;">
          ${getFortaLogoSvg()}
        </div>
      </div>

      <div class="cover-main-body">
        <h1 class="cover-main-title" style="font-size: 3.6rem; letter-spacing: 1px;">
          ${(state.proposal.mainTitle || 'PROPOSTA COMERCIAL').replace(/\n/g, '<br>').replace(/ /g, '<br>')}
        </h1>
        <div class="cover-date-string" style="font-size: 1.3rem; margin-top: 8px; color: #cbd5e1;">${formatDateExtenso(state.proposal.date)}</div>
      </div>

      <div class="cover-client-card">
        <div class="cover-client-label" style="font-size: 0.9rem;">${state.proposal.clientPrefix || 'Para:'}</div>
        <div class="cover-client-name" style="font-size: 1.4rem; font-weight: 800; color: #FFFFFF;">${state.client.name}</div>
        <div style="font-size: 1.05rem; color: #cbd5e1; margin-top: 4px; font-weight: 600;">${state.client.branch || ''}</div>
        <div class="cover-client-details" style="margin-top: 8px;">
          <span>CNPJ: ${state.client.cnpj || 'Não informado'}</span>
          <span>•</span>
          <span>${state.client.city || ''}</span>
        </div>
        ${(state.client.contactPerson || state.client.phone || state.client.email) ? `
          <div class="cover-client-details" style="margin-top: 6px; font-size: 0.85rem; color: #94a3b8; flex-wrap: wrap;">
            ${[
              state.client.contactPerson ? `A/C: ${state.client.contactPerson}` : '',
              state.client.phone ? `Tel: ${state.client.phone}` : '',
              state.client.email ? `E-mail: ${state.client.email}` : ''
            ].filter(Boolean).join(' &nbsp;•&nbsp; ')}
          </div>
        ` : ''}
      </div>

      <div class="doc-page-footer">
        <div>Ref: <strong>${state.proposal.number}</strong></div>
        <div class="footer-web">${state.company.website}</div>
      </div>
    </div>
  `;

  // -------------------------------------------------------------
  // PÁGINAS DE FICHAS TÉCNICAS (Fiel às Páginas 2 a 6 do PDF)
  // -------------------------------------------------------------
  if (state.proposal.includeTechnicalSheets) {
    selectedProducts.forEach((prod, pIdx) => {
      html += `
        <div class="doc-page">
          <div class="doc-page-header">
            <div style="width: 140px; height: 35px;">
              ${getFortaLogoSvg()}
            </div>
            <div class="header-doc-meta">
              UNDERCAR • FORTATECH.COM.BR • PÁG 0${pIdx + 2}
            </div>
          </div>

          <div class="product-hero-header" style="margin-bottom: 16px;">
            <h2 class="product-main-name" style="font-size: 2.3rem; font-style: italic; font-weight: 900; letter-spacing: 0.5px;">
              ${prod.name.toUpperCase()}
            </h2>
            ${prod.badge ? `
              <div class="product-badges-row">
                <span class="product-badge-item">★ ${prod.badge}</span>
                <span class="product-badge-homolog">Alta Tecnologia & Precisão</span>
              </div>
            ` : ''}
          </div>

          <!-- Imagem / Ilustração Fiel do Equipamento -->
          ${getProductIllustration(prod)}

          <div class="product-intro-desc">
            <strong style="color: var(--primary-red); font-size: 1.05rem; display: block; margin-bottom: 4px;">${prod.tagline || ''}</strong>
            ${prod.description}
          </div>

          <!-- Lista de Destaques Operacionais -->
          <div class="features-grid">
            ${(prod.features || []).map(feat => `
              <div class="feature-pill">
                <span class="feature-pill-icon" style="background: #E50914; color: #fff; width: 18px; height: 18px; border-radius: 4px; display: inline-flex; align-items: center; justify-content: center; font-size: 11px;">
                  ✓
                </span>
                <span>${feat}</span>
              </div>
            `).join('')}
          </div>

          <!-- Tabela de Especificações Técnicas -->
          ${prod.specs && prod.specs.length > 0 ? `
            <div class="tech-spec-section">
              <div class="tech-spec-title">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                  <line x1="8" y1="21" x2="16" y2="21"></line>
                  <line x1="12" y1="17" x2="12" y2="21"></line>
                </svg>
                ESPECIFICAÇÕES TÉCNICAS OFICIAIS
              </div>
              <div class="tech-spec-grid">
                ${prod.specs.map(s => `
                  <div class="tech-spec-row">
                    <span class="tech-spec-label">${s.label}</span>
                    <span class="tech-spec-val">${s.value}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <div class="doc-page-footer">
            <div>${state.client.name}</div>
            <div class="footer-web">${state.company.website}</div>
          </div>
        </div>
      `;
    });
  }

  // -------------------------------------------------------------
  // PÁGINA(S): QUADRO FINANCEIRO & INVESTIMENTO (PAGINAÇÃO DINÂMICA)
  // Suporta propostas com múltiplos itens sem cortar a página
  // -------------------------------------------------------------
  const allQuoteItems = [
    ...selectedProducts.map(p => ({
      isService: false,
      qty: p.quantity || 1,
      name: p.name,
      description: '',
      price: p.defaultPrice,
      discount: p.defaultDiscount || 0
    })),
    ...selectedServices.map(s => ({
      isService: true,
      qty: s.quantity || 1,
      name: s.name,
      description: s.description || '',
      price: s.price,
      discount: s.discount || 0
    }))
  ];

  if (state.proposal.enableDifal && state.proposal.difalShowInTable && totals.difalAmount > 0) {
    const isClient = state.proposal.difalMode === 'client';
    const isIncluded = state.proposal.difalMode === 'included';
    const modeTag = isClient ? ' (Por Conta do Comprador)' : (isIncluded ? ' (Incluso no Preço)' : '');
    const ufTag = state.proposal.difalUF ? ` - ${state.proposal.difalUF.toUpperCase()}` : '';
    const rateTag = state.proposal.difalRate ? ` (${state.proposal.difalRate}%)` : '';

    allQuoteItems.push({
      isService: true,
      isDifal: true,
      isClientInfo: isClient,
      isIncluded: isIncluded,
      qty: 1,
      name: `DIFAL (ICMS${rateTag}${ufTag})${modeTag}`,
      description: state.proposal.difalDesc || (
        isClient 
          ? 'Diferencial de Alíquota interestadual - recolhimento sob responsabilidade do comprador' 
          : (isIncluded 
              ? 'Diferencial de Alíquota interestadual já contemplado nos valores propostos' 
              : 'Diferencial de Alíquota interestadual acrescido ao montante da proposta')
      ),
      price: totals.difalAmount,
      discount: (isClient || isIncluded) ? totals.difalAmount : 0
    });
  }

  // Algoritmo de Paginação Inteligente para Documentos A4
  function paginateQuoteItems(items) {
    if (items.length <= 4) return [items];
    const pages = [];
    let list = [...items];
    while (list.length > 0) {
      if (list.length <= 4) {
        pages.push(list);
        break;
      }
      if (list.length === 5) {
        pages.push(list.slice(0, 3));
        list = list.slice(3);
      } else {
        const take = Math.min(6, list.length - 2);
        pages.push(list.slice(0, take));
        list = list.slice(take);
      }
    }
    return pages;
  }

  const financialPages = paginateQuoteItems(allQuoteItems);

  financialPages.forEach((pageItems, pageIdx) => {
    const isLastPage = (pageIdx === financialPages.length - 1);
    const pageNumberText = financialPages.length > 1 ? ` (${pageIdx + 1}/${financialPages.length})` : '';

    html += `
      <div class="doc-page">
        <div class="doc-page-header">
          <div style="width: 140px; height: 35px;">
            ${getFortaLogoSvg()}
          </div>
          <div class="header-doc-meta">
            CONDIÇÕES COMERCIAIS & INVESTIMENTO${pageNumberText}
          </div>
        </div>

        <div style="margin-bottom: 20px;">
          <h2 style="font-family: var(--font-display); font-size: 2.1rem; font-weight: 900; letter-spacing: -0.5px; margin-bottom: 4px;">
            Preços, Condições de Pagamento, Prazos${pageIdx > 0 ? ' (Continuação)' : ''}
          </h2>
          <div style="font-size: 0.95rem; color: var(--text-muted);">
            Investimento com bonificação especial aplicada para <strong>${state.client.name}</strong>
          </div>
        </div>

        <!-- Versão Desktop e Impressão (Tabela Formal Grid A4) -->
        <div class="price-table-desktop">
          <div class="price-table-wrap" style="border: 2px solid #E50914; border-radius: 8px; overflow: hidden;">
            <table class="price-table" style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="background: #E50914; color: #FFFFFF;">
                  <th style="padding: 14px 12px; text-align: center; font-weight: 800; font-size: 0.85rem; width: 60px;">QUANT</th>
                  <th style="padding: 14px 16px; text-align: left; font-weight: 800; font-size: 0.85rem;">PRODUTO / SERVIÇO</th>
                  <th style="padding: 14px 16px; text-align: right; font-weight: 800; font-size: 0.85rem;">VALOR UNITÁRIO</th>
                  <th style="padding: 14px 16px; text-align: right; font-weight: 800; font-size: 0.85rem;">${(state.proposal.discountCampaignName || 'DESCONTO ESPECIAL').toUpperCase()}</th>
                  <th style="padding: 14px 16px; text-align: right; font-weight: 800; font-size: 0.85rem;">VALOR TOTAL</th>
                </tr>
              </thead>
              <tbody>
                ${pageItems.map((item, idx) => {
                  const qty = item.qty || 1;
                  const unitOrig = item.price;
                  const unitDisc = item.discount || 0;
                  const totalItem = (unitOrig - unitDisc) * (item.isService ? 1 : qty);

                  let discColContent = '—';
                  let totalColContent = formatBRL(totalItem);

                  if (item.isDifal) {
                    if (item.isClientInfo) {
                      discColContent = '<span style="color: #fbbf24; font-size: 0.78rem; font-weight: 700;">POR CONTA</span>';
                      totalColContent = '<span style="color: #fbbf24; font-size: 0.85rem; font-weight: 800;">INFORMATIVO</span>';
                    } else if (item.isIncluded) {
                      discColContent = '<span style="color: #38bdf8; font-size: 0.78rem; font-weight: 700;">JÁ INCLUSO</span>';
                      totalColContent = '<span style="color: #38bdf8; font-size: 0.85rem; font-weight: 800;">INCLUSO</span>';
                    } else {
                      discColContent = '—';
                      totalColContent = formatBRL(totalItem);
                    }
                  } else if (unitDisc > 0) {
                    discColContent = formatBRL(unitDisc * (item.isService ? 1 : qty));
                  }

                  return `
                    <tr style="background: ${idx % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.05)'}; border-bottom: 1px solid #232838;">
                      <td style="padding: 14px 12px; text-align: center; font-weight: 800; color: #E50914;">${qty}</td>
                      <td style="padding: 14px 16px;">
                        <div style="font-weight: 800; color: #FFFFFF; font-size: 0.95rem;">${item.name.toUpperCase()}</div>
                        ${item.description ? `<div style="font-size: 0.78rem; color: #94a3b8; margin-top: 2px;">${item.description}</div>` : ''}
                      </td>
                      <td style="padding: 14px 16px; text-align: right; color: #cbd5e1; font-weight: 600;">${formatBRL(unitOrig)}</td>
                      <td style="padding: 14px 16px; text-align: right; color: #22c55e; font-weight: 800;">${discColContent}</td>
                      <td style="padding: 14px 16px; text-align: right; font-weight: 900; color: #FFFFFF; font-size: 1.05rem;">${totalColContent}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Versão Mobile (Cards Executivos 100% Responsivos e Legíveis no Celular) -->
        <div class="price-cards-mobile">
          ${pageItems.map((item, idx) => {
            const qty = item.qty || 1;
            const unitOrig = item.price;
            const unitDisc = item.discount || 0;
            const totalItem = (unitOrig - unitDisc) * (item.isService ? 1 : qty);

            return `
              <div class="price-mobile-card">
                <div class="pmc-top">
                  <span class="pmc-badge">${qty}x</span>
                  <div class="pmc-name">${item.name.toUpperCase()}</div>
                </div>
                ${item.description ? `<div class="pmc-desc">${item.description}</div>` : ''}
                <div class="pmc-breakdown">
                  <div class="pmc-row">
                    <span class="pmc-row-lbl">VALOR TABELA / UNIT.</span>
                    <span class="pmc-row-val orig">${formatBRL(unitOrig)}</span>
                  </div>
                  ${item.isDifal ? `
                    <div class="pmc-row disc-row">
                      <span class="pmc-row-lbl">CONDIÇÃO FISCAL</span>
                      <span class="pmc-row-val disc" style="color: ${item.isClientInfo ? '#fbbf24' : (item.isIncluded ? '#38bdf8' : '#4ade80')};">
                        ${item.isClientInfo ? 'POR CONTA DO CLIENTE' : (item.isIncluded ? 'JÁ INCLUSO NO PREÇO' : 'ACRESCIDO AO TOTAL')}
                      </span>
                    </div>
                  ` : (unitDisc > 0 ? `
                    <div class="pmc-row disc-row">
                      <span class="pmc-row-lbl">${(state.proposal.discountCampaignName || 'DESCONTO ESPECIAL').toUpperCase()}</span>
                      <span class="pmc-row-val disc">- ${formatBRL(unitDisc * (item.isService ? 1 : qty))}</span>
                    </div>
                  ` : '')}
                  <div class="pmc-row total-row">
                    <span class="pmc-row-lbl">VALOR FINAL LÍQUIDO</span>
                    <span class="pmc-row-val total" style="color: ${item.isClientInfo ? '#fbbf24' : (item.isIncluded ? '#38bdf8' : '#ffffff')};">
                      ${item.isDifal && item.isClientInfo ? 'INFORMATIVO' : (item.isDifal && item.isIncluded ? 'INCLUSO' : formatBRL(totalItem))}
                    </span>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        ${!isLastPage ? `
          <div style="margin-top: 15px; text-align: right; color: #94a3b8; font-size: 0.85rem; font-style: italic;">
            Continua na página seguinte com o fechamento do investimento ➔
          </div>
        ` : `
          <!-- Caixa de Total da Proposta (Layout Executivo e Refinado) -->
          <div class="total-investment-box-wrap" style="display: flex; justify-content: flex-end; margin-top: 24px;">
            <div class="total-investment-box" style="text-align: right; background: #131722; border: 2px solid #E50914; padding: 20px 32px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.5), 0 0 20px rgba(229,9,20,0.2);">
              <div class="total-label-display" style="font-size: 1.1rem; font-weight: 700; color: #cbd5e1; margin-bottom: 4px;">Total da proposta:</div>
              <div class="total-value-display" style="font-family: var(--font-display); font-size: 2.7rem; font-weight: 900; color: #ffffff; letter-spacing: -0.5px;">
                ${formatBRL(totals.finalTotal)}
              </div>
              ${totals.totalDiscounts > 0 ? `
                <div class="economy-badge-wrap" style="margin-top: 6px;">
                  <span class="economy-badge-pill" style="font-size: 0.82rem; color: #22c55e; font-weight: 800; display: inline-flex; align-items: center; gap: 6px; background: rgba(34, 197, 94, 0.12); border: 1px solid rgba(34, 197, 94, 0.3); padding: 4px 12px; border-radius: 20px;">
                    <span>✓</span> Economia Total Concedida: ${formatBRL(totals.totalDiscounts)}
                  </span>
                </div>
              ` : ''}

              ${state.proposal.enableDifal && totals.difalAmount > 0 ? `
                <div class="difal-display-box" style="margin-top: 10px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.12); border-radius: 8px; padding: 8px 16px; text-align: right; display: inline-block;">
                  <div class="difal-header" style="font-size: 0.75rem; font-weight: 800; color: #ff4d58; text-transform: uppercase; letter-spacing: 0.5px; display: flex; align-items: center; justify-content: flex-end; gap: 6px;">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
                    DIFAL ICMS ${state.proposal.difalUF ? `(${state.proposal.difalUF.toUpperCase()})` : ''}:
                  </div>
                  <div class="difal-val-text" style="font-family: var(--font-display); font-size: 1.25rem; font-weight: 900; color: #ffffff; margin-top: 2px;">
                    ${formatBRL(totals.difalAmount)}
                    <span style="font-size: 0.75rem; font-weight: 700; color: ${state.proposal.difalMode === 'added' ? '#4ade80' : (state.proposal.difalMode === 'client' ? '#fbbf24' : '#38bdf8')}; margin-left: 6px;">
                      ${state.proposal.difalMode === 'added' ? '(+ Acrescido ao Total)' : (state.proposal.difalMode === 'client' ? '(Por Conta do Comprador)' : '(Incluso no Preço)')}
                    </span>
                  </div>
                  ${state.proposal.difalDesc ? `<div class="difal-desc-text" style="font-size: 0.75rem; color: #94a3b8; margin-top: 2px;">${state.proposal.difalDesc}</div>` : ''}
                </div>
              ` : ''}

              ${state.proposal.enableInstallments ? (() => {
                if (state.proposal.installmentCustomText && state.proposal.installmentCustomText.trim().length > 0) {
                  return `
                    <div class="installment-display-box" style="margin-top: 10px; background: rgba(229, 9, 20, 0.12); border: 1px solid rgba(229, 9, 20, 0.4); border-radius: 8px; padding: 8px 14px; text-align: right; display: inline-block;">
                      <div class="installment-header" style="font-size: 0.75rem; font-weight: 800; color: #ff4d58; text-transform: uppercase; letter-spacing: 0.5px; display: flex; align-items: center; justify-content: flex-end; gap: 6px;">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>
                        Opção de Parcelamento:
                      </div>
                      <div class="installment-custom-text" style="font-family: var(--font-display); font-size: 1.15rem; font-weight: 800; color: #ffffff; margin-top: 2px;">
                        ${state.proposal.installmentCustomText}
                      </div>
                    </div>
                  `;
                }

                const count = state.proposal.installmentCount || 12;
                const installmentVal = (state.proposal.installmentValue && state.proposal.installmentValue > 0) 
                  ? state.proposal.installmentValue 
                  : (totals.finalTotal / count);
                const desc = state.proposal.installmentDesc || 'Sem juros direto de fábrica / Cartão BNDES';

                return `
                  <div class="installment-display-box" style="margin-top: 10px; background: rgba(229, 9, 20, 0.12); border: 1px solid rgba(229, 9, 20, 0.4); border-radius: 8px; padding: 8px 16px; text-align: right; display: inline-block;">
                    <div class="installment-header" style="font-size: 0.75rem; font-weight: 800; color: #ff4d58; text-transform: uppercase; letter-spacing: 0.5px; display: flex; align-items: center; justify-content: flex-end; gap: 6px;">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>
                      Opção de Parcelamento:
                    </div>
                    <div class="installment-val-text" style="font-family: var(--font-display); font-size: 1.3rem; font-weight: 900; color: #ffffff; margin-top: 3px;">
                      ${count}x de <span style="color: #ff4d58;">${formatBRL(installmentVal)}</span>
                    </div>
                    ${desc ? `<div class="installment-desc-text" style="font-size: 0.75rem; color: #cbd5e1; font-weight: 600; margin-top: 2px;">(${desc})</div>` : ''}
                  </div>
                `;
              })() : ''}
            </div>
          </div>
        `}

        <div class="doc-page-footer">
          <div style="width: 130px; height: 35px;">
            ${getFortaLogoSvg()}
          </div>
          <div class="footer-web">${state.company.website}</div>
        </div>
      </div>
    `;
  });

  // -------------------------------------------------------------
  // PÁGINA: DETALHES, FORMAS DE PAGAMENTO, FRETE, IMPOSTOS E GARANTIA (Pág 8 do PDF)
  // -------------------------------------------------------------
  if (state.proposal.includeTermsAndPayment) {
    html += `
      <div class="doc-page">
        <div class="doc-page-header">
          <div style="width: 140px; height: 35px;">
            ${getFortaLogoSvg()}
          </div>
          <div class="header-doc-meta">
            DETALHES COMERCIAIS & FISCAIS
          </div>
        </div>

        <div style="margin-bottom: 24px;">
          <h2 style="font-family: var(--font-display); font-size: 2.4rem; font-weight: 900; letter-spacing: -0.5px;">
            Detalhes
          </h2>
        </div>

        <div class="terms-cards-container" style="display: flex; flex-direction: column; gap: 14px;">
          ${state.terms.payment ? `
            <div class="term-detail-card" style="background: rgba(255,255,255,0.03); border-left: 4px solid #E50914; padding: 12px 18px; border-radius: 6px;">
              <div style="font-weight: 900; font-size: 0.95rem; text-transform: uppercase; color: #FFFFFF; margin-bottom: 4px;">
                FORMAS DE PAGAMENTO
              </div>
              <div style="font-size: 0.88rem; line-height: 1.5; color: #cbd5e1;">
                ${state.terms.payment}
              </div>
            </div>
          ` : ''}

          ${state.terms.shipping ? `
            <div class="term-detail-card" style="background: rgba(255,255,255,0.03); border-left: 4px solid #E50914; padding: 12px 18px; border-radius: 6px;">
              <div style="font-weight: 900; font-size: 0.95rem; text-transform: uppercase; color: #FFFFFF; margin-bottom: 4px;">
                FRETE
              </div>
              <div style="font-size: 0.88rem; line-height: 1.5; color: #cbd5e1;">
                ${state.terms.shipping}
              </div>
            </div>
          ` : ''}

          ${state.terms.deliveryTime ? `
            <div class="term-detail-card" style="background: rgba(255,255,255,0.03); border-left: 4px solid #E50914; padding: 12px 18px; border-radius: 6px;">
              <div style="font-weight: 900; font-size: 0.95rem; text-transform: uppercase; color: #FFFFFF; margin-bottom: 4px;">
                PRAZO DE ENTREGA
              </div>
              <div style="font-size: 0.88rem; line-height: 1.5; color: #cbd5e1;">
                ${state.terms.deliveryTime}
              </div>
            </div>
          ` : ''}

          ${state.terms.taxes ? `
            <div class="term-detail-card" style="background: rgba(255,255,255,0.03); border-left: 4px solid #E50914; padding: 12px 18px; border-radius: 6px;">
              <div style="font-weight: 900; font-size: 0.95rem; text-transform: uppercase; color: #FFFFFF; margin-bottom: 4px;">
                IMPOSTOS
              </div>
              <div style="font-size: 0.88rem; line-height: 1.5; color: #cbd5e1;">
                ${state.terms.taxes}
              </div>
            </div>
          ` : ''}

          ${state.proposal.enableDifal ? `
            <div class="term-detail-card" style="background: rgba(229, 9, 20, 0.05); border-left: 4px solid #E50914; padding: 12px 18px; border-radius: 6px;">
              <div style="font-weight: 900; font-size: 0.95rem; text-transform: uppercase; color: #E50914; margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px;">
                <span>DIFERENCIAL DE ALÍQUOTA (DIFAL / ICMS)</span>
                <span style="font-size: 0.75rem; font-weight: 800; background: #E50914; color: #fff; padding: 2px 8px; border-radius: 4px; letter-spacing: 0.5px;">
                  ${state.proposal.difalMode === 'added' ? 'ACRESCIDO AO TOTAL' : (state.proposal.difalMode === 'client' ? 'POR CONTA DO COMPRADOR' : 'INCLUSO NO VALOR')}
                </span>
              </div>
              <div style="font-size: 0.88rem; line-height: 1.5; color: #cbd5e1;">
                ${(() => {
                  if (state.proposal.difalDesc && state.proposal.difalDesc.trim().length > 0) {
                    return state.proposal.difalDesc;
                  }
                  const ufText = state.proposal.difalUF ? ` ao estado de destino (${state.proposal.difalUF.toUpperCase()})` : '';
                  const valText = totals.difalAmount > 0 ? ` no valor de ${formatBRL(totals.difalAmount)}` : '';
                  const rateText = state.proposal.difalRate ? ` (alíquota de ${state.proposal.difalRate}%)` : '';
                  
                  if (state.proposal.difalMode === 'added') {
                    return `Diferencial de Alíquota de ICMS (DIFAL) aplicável${ufText}${rateText}${valText}. O valor do DIFAL está devidamente acrescido ao montante total da proposta comercial para recolhimento via GNRE ou faturamento.`;
                  } else if (state.proposal.difalMode === 'client') {
                    return `Diferencial de Alíquota de ICMS (DIFAL) aplicável${ufText}${rateText}${valText}. Conforme legislação fiscal vigente, o recolhimento deste tributo é de exclusiva responsabilidade do cliente comprador na entrada em sua unidade federativa.`;
                  } else {
                    return `Diferencial de Alíquota de ICMS (DIFAL) aplicável${ufText}${rateText}${valText}. O montante tributário correspondente já se encontra contemplado e embutido nos preços unitários cotados nesta proposta.`;
                  }
                })()}
              </div>
            </div>
          ` : ''}

          ${state.terms.warranty ? `
            <div class="term-detail-card" style="background: rgba(255,255,255,0.03); border-left: 4px solid #E50914; padding: 12px 18px; border-radius: 6px;">
              <div style="font-weight: 900; font-size: 0.95rem; text-transform: uppercase; color: #FFFFFF; margin-bottom: 4px;">
                GARANTIA
              </div>
              <div style="font-size: 0.88rem; line-height: 1.5; color: #cbd5e1;">
                ${state.terms.warranty}
              </div>
            </div>
          ` : ''}

          ${state.terms.backupMachine ? `
            <div class="term-detail-card" style="background: rgba(255,255,255,0.03); border-left: 4px solid #E50914; padding: 12px 18px; border-radius: 6px;">
              <div style="font-weight: 900; font-size: 0.95rem; text-transform: uppercase; color: #FFFFFF; margin-bottom: 4px;">
                BENEFÍCIO MÁQUINA RESERVA (BACKUP)
              </div>
              <div style="font-size: 0.88rem; line-height: 1.5; color: #cbd5e1;">
                ${state.terms.backupMachine}
              </div>
            </div>
          ` : ''}
        </div>

        <div class="doc-page-footer">
          <div style="width: 130px; height: 35px;">
            ${getFortaLogoSvg()}
          </div>
          <div class="footer-web">${state.company.website}</div>
        </div>
      </div>

      <!-- PÁGINA: SUPORTE TÉCNICO, ASSISTÊNCIA E CONSIDERAÇÕES (Pág 9 do PDF) -->
      <div class="doc-page">
        <div class="doc-page-header">
          <div style="width: 140px; height: 35px;">
            ${getFortaLogoSvg()}
          </div>
          <div class="header-doc-meta">
            SUPORTE TÉCNICO & DIRETRIZES
          </div>
        </div>

        <div style="margin-bottom: 24px;">
          <h2 style="font-family: var(--font-display); font-size: 2.2rem; font-weight: 900; letter-spacing: -0.5px;">
            Suporte Técnico,<br>Assistência, Considerações.
          </h2>
        </div>

        <div class="terms-cards-container" style="display: flex; flex-direction: column; gap: 14px;">
          <div class="term-detail-card" style="background: rgba(255,255,255,0.03); border-left: 4px solid #E50914; padding: 12px 18px; border-radius: 6px;">
            <div style="font-weight: 900; font-size: 0.95rem; text-transform: uppercase; color: #FFFFFF; margin-bottom: 4px;">
              ASSISTÊNCIA TÉCNICA
            </div>
            <div style="font-size: 0.85rem; line-height: 1.5; color: #cbd5e1;">
              ${state.terms.backupMachine ? `${state.terms.backupMachine}<br><br>` : ''}
              A Assistência técnica poderá ser realizada nas instalações da Forta em Santa Catarina, no escritório de São Paulo ou em parceiros/postos de assistência técnica designados. O cliente deverá consultar a Forta antes do envio do equipamento para confirmar a melhor base de apoio para a solução. As peças de reposição estão localizadas no estoque central de Santa Catarina. ${state.terms.techHourRate ? `Fora da garantia, o custo da hora técnica de manutenção é de R$ 135,00.` : ''}
            </div>
          </div>

          ${state.terms.technicalSupport ? `
            <div class="term-detail-card" style="background: rgba(255,255,255,0.03); border-left: 4px solid #E50914; padding: 12px 18px; border-radius: 6px;">
              <div style="font-weight: 900; font-size: 0.95rem; text-transform: uppercase; color: #FFFFFF; margin-bottom: 4px;">
                SUPORTE TÉCNICO
              </div>
              <div style="font-size: 0.85rem; line-height: 1.5; color: #cbd5e1;">
                ${state.terms.technicalSupport}
              </div>
            </div>
          ` : ''}

          ${state.terms.training ? `
            <div class="term-detail-card" style="background: rgba(255,255,255,0.03); border-left: 4px solid #E50914; padding: 12px 18px; border-radius: 6px;">
              <div style="font-weight: 900; font-size: 0.95rem; text-transform: uppercase; color: #FFFFFF; margin-bottom: 4px;">
                TREINAMENTO
              </div>
              <div style="font-size: 0.85rem; line-height: 1.5; color: #cbd5e1;">
                ${state.terms.training}
              </div>
            </div>
          ` : ''}
        </div>

        <div style="text-align: right; margin-top: 25px;">
          <div style="font-family: var(--font-display); font-size: 1.15rem; font-weight: 900; color: #E50914; letter-spacing: 0.5px;">
            VALIDADE DA PROPOSTA: ${state.proposal.validityDays} DIAS
          </div>
        </div>

        <div class="doc-page-footer">
          <div style="width: 130px; height: 35px;">
            ${getFortaLogoSvg()}
          </div>
          <div class="footer-web">${state.company.website}</div>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------
  // PÁGINA: CONTRA-CAPA & CONTATO OFICIAL (Pág 10 do PDF)
  // -------------------------------------------------------------
  html += `
    <div class="doc-page back-cover" style="text-align: center; display: flex; flex-direction: column; justify-content: space-between;">
      <div style="width: 100%; height: 30px;"></div>

      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center;">
        <!-- Logo Forta Tech Central -->
        <div style="width: 320px; height: 85px; margin-bottom: 40px;">
          ${getFortaLogoSvg()}
        </div>

        <!-- Banner Telefone Vermelho -->
        <div style="background: #E50914; width: 100%; max-width: 500px; padding: 14px 20px; border-radius: 8px; display: flex; align-items: center; justify-content: center; gap: 12px; margin-bottom: 25px; box-shadow: 0 8px 25px rgba(229,9,20,0.4);">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
          </svg>
          <span style="font-family: var(--font-display); font-size: 1.5rem; font-weight: 900; color: #FFFFFF; letter-spacing: 0.5px;">
            ${state.proposal.sellerPhone || state.company.phone}
          </span>
        </div>

        <!-- Endereço e Contatos -->
        <div style="color: #cbd5e1; font-size: 0.95rem; line-height: 1.6; max-width: 520px; margin-bottom: 25px;">
          <div>${state.company.address}</div>
          <div>${state.company.cityStateZip}</div>
          <div style="margin-top: 6px; font-weight: 700; color: #FFFFFF;">Email: ${state.proposal.sellerEmail || state.company.email}</div>
        </div>

        <!-- Site Oficial -->
        <div style="font-family: var(--font-display); font-size: 1.35rem; font-weight: 900; color: #FFFFFF; letter-spacing: 0.5px; margin-bottom: 30px;">
          ${state.company.website}
        </div>
      </div>

      <div class="doc-page-footer">
        <div>${state.company.name || 'FORTA TECH'} • ${state.company.slogan || 'Soluções Automotivas de Alta Precisão'}</div>
        <div class="footer-web">${state.company.website}</div>
      </div>
    </div>
  `;

  docContainer.innerHTML = html;
}

// Ações Globais: Impressão, Download Standalone, Templates, Novo Item
function initGlobalActions() {
  // Impressão / PDF Desktop
  document.getElementById('btn-print-pdf')?.addEventListener('click', () => {
    document.body.classList.remove('print-mobile-mode');
    document.body.classList.add('print-desktop-mode');
    window.print();
  });

  // Listener inteligente automático para atalhos de teclado (Ctrl+P / Cmd+P) e navegadores
  window.addEventListener('beforeprint', () => {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 768;
    if (isMobile) {
      document.body.classList.remove('print-desktop-mode');
      document.body.classList.add('print-mobile-mode');
    } else {
      document.body.classList.remove('print-mobile-mode');
      document.body.classList.add('print-desktop-mode');
    }
  });

  // Alternador de Temas
  const themeDarkBtn = document.getElementById('theme-dark-btn');
  const themeLightBtn = document.getElementById('theme-light-btn');
  const docContainer = document.getElementById('proposal-document');

  themeDarkBtn?.addEventListener('click', () => {
    themeDarkBtn.classList.add('active');
    themeLightBtn.classList.remove('active');
    docContainer.classList.remove('theme-clean-light');
    state.proposal.theme = 'dark-tech';
  });

  themeLightBtn?.addEventListener('click', () => {
    themeLightBtn.classList.add('active');
    themeDarkBtn.classList.remove('active');
    docContainer.classList.add('theme-clean-light');
    state.proposal.theme = 'clean-light';
  });

  // Exportar HTML Independente (com estilos embutidos)
  document.getElementById('btn-export-html')?.addEventListener('click', () => {
    exportStandaloneHTML();
  });

  // Adicionar Novo Serviço / Frete Customizado
  document.getElementById('btn-add-service')?.addEventListener('click', () => {
    const newName = prompt('Nome do Serviço / Frete / Taxa:', 'Frete Rodoviário Dedicado');
    if (!newName) return;
    const newPrice = parseFloat(prompt('Valor do Serviço (R$):', '2500')) || 0;
    const newDesc = prompt('Descrição / Detalhes do Serviço:', 'Transporte com seguro de carga e entrega no local.') || '';

    state.services.push({
      id: 'srv_' + Date.now(),
      name: newName,
      description: newDesc,
      price: newPrice,
      discount: 0,
      selected: true,
      quantity: 1
    });

    renderServicesEditor();
    renderProposalDocument();
  });

  // Adicionar Equipamento Customizado
  document.getElementById('btn-add-custom-prod')?.addEventListener('click', () => {
    const newName = prompt('Nome do Equipamento / Produto:', 'Elevador Automotivo 4 Toneladas Forta Tech');
    if (!newName) return;
    const newPrice = parseFloat(prompt('Preço de Tabela (R$):', '25000')) || 0;
    const newDiscount = parseFloat(prompt('Desconto Especial (R$):', '3000')) || 0;

    state.catalog.push({
      id: 'custom_' + Date.now(),
      name: newName,
      category: 'Equipamentos Especiais',
      tagline: 'Solução de Alta Resistência e Produtividade',
      badge: 'Garantia Forta Tech',
      description: 'Equipamento de alta robustez desenvolvido para alta demanda operacional em centros automotivos.',
      features: [
        'Estrutura reforçada de máxima segurança',
        'Acionamento suave e silencioso',
        'Trava de segurança mecânica e pneumática'
      ],
      specs: [
        { label: 'Capacidade', value: 'Conforme aplicação' },
        { label: 'Garantia', value: '12 Meses' }
      ],
      defaultPrice: newPrice,
      defaultDiscount: newDiscount,
      selected: true,
      quantity: 1,
      isCustom: true,
      _isDrawerOpen: true
    });

    renderProductsEditor();
    renderProposalDocument();

    setTimeout(() => {
      const cards = document.querySelectorAll('.item-card-edit');
      const lastCard = cards[cards.length - 1];
      if (lastCard) {
        lastCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  });

  // Resetar para Modelo Padrão Águia Branca
  document.getElementById('btn-reset-template')?.addEventListener('click', () => {
    if (confirm('Deseja restaurar a proposta para o modelo original Águia Branca?')) {
      state.client = JSON.parse(JSON.stringify(DEFAULT_CONFIG.client));
      state.proposal = JSON.parse(JSON.stringify(DEFAULT_CONFIG.proposal));
      state.terms = JSON.parse(JSON.stringify(DEFAULT_CONFIG.terms));
      state.catalog = DEFAULT_CATALOG.filter(p => p.selected).map(p => JSON.parse(JSON.stringify(p)));
      state.services = JSON.parse(JSON.stringify(DEFAULT_SERVICES));
      populateFormFields();
      renderProductsEditor();
      renderServicesEditor();
      renderProposalDocument();
    }
  });
}

// Exportador de HTML Standalone (100% Autônomo e com CSS Inlined)
function exportStandaloneHTML() {
  const proposalHtml = document.getElementById('proposal-document').outerHTML;
  const inlinedCSS = typeof DOC_EMBEDDED_CSS !== 'undefined' ? DOC_EMBEDDED_CSS : '';

  const fullStandalone = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Proposta Comercial - Forta Tech - ${state.client.name}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@500;700;900&display=swap" rel="stylesheet">
  <style>
    ${inlinedCSS}
  </style>
</head>
<body>
  <!-- Barra de Ações do Documento Exportado -->
  <div class="export-top-bar">
    <div class="export-brand-title">
      <span style="background:#E50914; color:#fff; padding:4px 10px; border-radius:4px; font-size:0.85rem; font-weight:900; letter-spacing:0.5px;">FORTA TECH</span>
      <span>Proposta Comercial • ${state.client.name}</span>
    </div>
    <div style="display: flex; gap: 10px;">
      <button class="export-btn" onclick="window.print()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="6 9 6 2 18 2 18 9"></polyline>
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
          <rect x="6" y="14" width="12" height="8"></rect>
        </svg>
        Imprimir / Salvar em PDF
      </button>
    </div>
  </div>

  <!-- Documento Oficial -->
  <div class="export-doc-container">
    ${proposalHtml}
  </div>

  <script>
    window.addEventListener('beforeprint', function() {
      var isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 768;
      if (isMobile) {
        document.body.classList.remove('print-desktop-mode');
        document.body.classList.add('print-mobile-mode');
      } else {
        document.body.classList.remove('print-mobile-mode');
        document.body.classList.add('print-desktop-mode');
      }
    });
  </script>
</body>
</html>`;

  const blob = new Blob([fullStandalone], { type: 'text/html;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `Proposta_Comercial_FortaTech_${state.client.name.replace(/[^a-zA-Z0-9]/g, '_')}.html`;
  a.click();
}

// ==========================================================================
// GERENCIADOR DO MODAL DE CATÁLOGO MASTER DE EQUIPAMENTOS
// ==========================================================================
function initCatalogModal() {
  const modal = document.getElementById('catalog-modal');
  const btnOpen = document.getElementById('btn-open-catalog-modal');
  const btnClose = document.getElementById('btn-close-catalog-modal');
  const searchInput = document.getElementById('catalog-search-input');
  const pillsContainer = document.getElementById('catalog-category-pills');
  const gridContainer = document.getElementById('catalog-items-grid');

  const catalogSource = (typeof DEFAULT_CATALOG !== 'undefined') ? DEFAULT_CATALOG : [];
  if (!modal || !btnOpen || catalogSource.length === 0) return;

  let activeCategory = 'all';
  let searchTerm = '';

  // Categorias disponíveis no Catálogo 2026
  const categories = [
    { id: 'all', label: 'Todos os Equipamentos' },
    { id: 'undercar', label: 'Alinhamento 3D' },
    { id: 'elevadores', label: 'Elevadores' },
    { id: 'balanceadoras', label: 'Balanceadoras & Desmontadoras' },
    { id: 'adas', label: 'Sistemas ADAS' },
    { id: 'scanners', label: 'Scanners & DTEA' },
    { id: 'injetores', label: 'Injeção & Bicos' },
    { id: 'atf', label: 'ATF & Ar Condicionado' },
    { id: 'vhe', label: 'Veículos Elétricos (VHE)' },
    { id: 'lubrificacao', label: 'Lubrificação & Pneus' }
  ];

  // Renderiza Pílulas de Categoria
  if (pillsContainer) {
    pillsContainer.innerHTML = categories.map(cat => `
      <button class="category-pill ${cat.id === 'all' ? 'active' : ''}" data-cat="${cat.id}">
        ${cat.label}
      </button>
    `).join('');

    pillsContainer.querySelectorAll('.category-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        pillsContainer.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        activeCategory = pill.getAttribute('data-cat');
        filterAndRenderCatalog();
      });
    });
  }

  // Filtragem e Renderização dos Cards
  function filterAndRenderCatalog() {
    if (!gridContainer) return;

    const term = searchTerm.toLowerCase().trim();
    const filtered = catalogSource.filter(item => {
      const matchCat = (activeCategory === 'all') || (item.categoryKey === activeCategory);
      const matchSearch = !term || 
        item.name.toLowerCase().includes(term) || 
        (item.description && item.description.toLowerCase().includes(term)) ||
        (item.category && item.category.toLowerCase().includes(term)) ||
        (item.tagline && item.tagline.toLowerCase().includes(term));
      return matchCat && matchSearch;
    });

    if (filtered.length === 0) {
      gridContainer.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #94a3b8;">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom: 12px; opacity: 0.6;">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <div style="font-size: 1.1rem; font-weight: 700; color: #fff; margin-bottom: 4px;">Nenhum equipamento encontrado</div>
          <div style="font-size: 0.9rem;">Tente pesquisar por outro termo ou selecione a categoria "Todos os Equipamentos".</div>
        </div>
      `;
      return;
    }

    gridContainer.innerHTML = filtered.map(item => {
      const priceText = item.defaultPrice > 0 ? formatBRL(item.defaultPrice) : 'Sob Consulta';
      const imgSrc = item.image || 'images/alinhadora_advanced_3d_black_edition.png';
      let cdnFallback = '';
      if (typeof EQUIPMENT_REAL_IMAGES !== 'undefined') {
        for (const key of Object.keys(EQUIPMENT_REAL_IMAGES)) {
          const entry = EQUIPMENT_REAL_IMAGES[key];
          if (entry && entry.local === imgSrc && entry.cdn && entry.cdn !== imgSrc) {
            cdnFallback = entry.cdn;
            break;
          }
        }
      }

      return `
        <div class="catalog-card-item">
          <div class="catalog-card-img-wrap">
            <img src="${imgSrc}" ${cdnFallback ? `data-cdn="${cdnFallback}" onerror="if(this.dataset.cdn && this.src !== this.dataset.cdn){this.src=this.dataset.cdn;}"` : ''} alt="${item.name}" loading="lazy">
          </div>
          <div class="catalog-card-body">
            <div>
              <div class="catalog-card-cat-badge">${item.category || 'Equipamento'}</div>
              <h4 class="catalog-card-title">${item.name}</h4>
              <p class="catalog-card-desc">${item.description || 'Equipamento de alta tecnologia e precisão operacional Forta Tech.'}</p>
            </div>
            <div class="catalog-card-footer">
              <div class="catalog-card-price ${item.defaultPrice > 0 ? '' : 'no-price'}">
                ${priceText}
              </div>
              <button class="btn-add-to-prop" data-item-id="${item.id}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                Adicionar
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Listener para adicionar produto
    gridContainer.querySelectorAll('.btn-add-to-prop').forEach(btn => {
      btn.addEventListener('click', () => {
        const itemId = btn.getAttribute('data-item-id');
        const masterItem = catalogSource.find(it => it.id === itemId);
        if (masterItem) {
          addEquipmentToProposal(masterItem, btn);
        }
      });
    });
  }

  // Adiciona o item à proposta
  function addEquipmentToProposal(masterItem, btnElement) {
    const existingIndex = state.catalog.findIndex(p => p.id === masterItem.id);

    if (existingIndex >= 0) {
      state.catalog[existingIndex].selected = true;
      state.catalog[existingIndex].quantity = (state.catalog[existingIndex].quantity || 1) + 1;
    } else {
      const cloned = JSON.parse(JSON.stringify(masterItem));
      cloned.selected = true;
      cloned.quantity = 1;
      cloned._isDrawerOpen = false;
      state.catalog.push(cloned);
    }

    // Feedback no botão
    if (btnElement) {
      const origText = btnElement.innerHTML;
      btnElement.style.background = '#22c55e';
      btnElement.innerHTML = '✓ Adicionado!';
      setTimeout(() => {
        btnElement.style.background = '';
        btnElement.innerHTML = origText;
      }, 1200);
    }

    // Atualiza a interface da proposta
    renderProductsEditor();
    renderProposalDocument();
  }

  // Eventos de Busca
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value;
      filterAndRenderCatalog();
    });
  }

  // Abrir / Fechar Modal
  btnOpen.addEventListener('click', () => {
    modal.style.display = 'flex';
    filterAndRenderCatalog();
    setTimeout(() => searchInput?.focus(), 100);
  });

  if (btnClose) {
    btnClose.addEventListener('click', () => {
      modal.style.display = 'none';
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.style.display === 'flex') {
      modal.style.display = 'none';
    }
  });
}

// ==========================================================================
// V2 EXTENSION: AUTENTICAÇÃO, GESTÃO E EDIÇÃO DE PROPOSTAS SALVAS
// ==========================================================================

let currentEditingProposalId = null;

function initV2AuthAndProposals() {
  renderUserBadge();
  bindAuthModalEvents();
  bindProposalsManagerEvents();
  updateProposalsCountBadge();
}

// 1. Renderiza a Badge de Usuário Logado ou Botão de Login
function renderUserBadge() {
  const container = document.getElementById('user-profile-badge');
  if (!container) return;

  const currentUser = V2Auth.getCurrentUser();

  if (currentUser) {
    closeAuthModal();
    const isAdm = currentUser.role === 'admin';
    const isGestor = currentUser.role === 'gestor';
    const initial = (currentUser.name && currentUser.name.length > 0) ? currentUser.name.charAt(0).toUpperCase() : 'U';

    const propBtnLabel = document.getElementById('label-proposals-btn');
    if (propBtnLabel) {
      propBtnLabel.textContent = isAdm ? 'Gestão de Propostas' : (isGestor ? `Propostas (${currentUser.managedArea})` : 'Minhas Propostas');
    }

    container.innerHTML = `
      <div class="user-pill">
        <div class="user-avatar ${isAdm || isGestor ? 'admin' : ''}">
          ${isAdm ? '👑' : (isGestor ? '⭐' : initial)}
        </div>
        <div class="user-name-role">
          <span class="user-name">${currentUser.name}</span>
          <span class="user-role-tag ${isAdm || isGestor ? 'admin' : ''}">
            ${isAdm ? 'Administrador Geral' : (isGestor ? `Gestor • ${currentUser.managedArea}` : (currentUser.title || 'Consultor Comercial'))}
          </span>
        </div>
        <button class="btn-logout" id="btn-logout" title="Sair da Conta (${currentUser.email})">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
        </button>
      </div>
    `;

    // Atualiza dados do vendedor na proposta com o usuário logado
    if (state.proposal && !currentEditingProposalId) {
      state.proposal.sellerName = currentUser.name;
      if (currentUser.phone) state.proposal.sellerPhone = currentUser.phone;
      if (currentUser.email) state.proposal.sellerEmail = currentUser.email;
      if (currentUser.title) state.proposal.sellerRole = currentUser.title;
      populateFormFields();
      renderProposalDocument();
    }

    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        if (confirm(`Deseja sair da conta de ${currentUser.name}?`)) {
          V2Auth.logout();
          cancelEditingProposal();
          renderUserBadge();
          updateProposalsCountBadge();
          openAuthModal('login');
          showV2Toast('Você saiu da sua conta.');
        }
      });
    }
  } else {
    container.innerHTML = `
      <button class="btn btn-outline btn-sm" id="btn-open-login-modal" style="display: flex; align-items: center; gap: 6px;">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
        <span>Entrar / Criar Conta</span>
      </button>
    `;

    const openBtn = document.getElementById('btn-open-login-modal');
    if (openBtn) {
      openBtn.addEventListener('click', () => openAuthModal('login'));
    }

    // Exibe a Tela de Login obrigatoriamente ao entrar sem sessão ativa
    openAuthModal('login');
  }
}

// 2. Atualiza contador de propostas no topo
function updateProposalsCountBadge() {
  const badge = document.getElementById('proposals-count-badge');
  if (!badge) return;

  const currentUser = V2Auth.getCurrentUser();
  if (!currentUser) {
    badge.textContent = '0';
    badge.style.display = 'none';
    return;
  }

  const list = V2DB.getProposals();
  badge.textContent = list.length;
  badge.style.display = 'inline-block';
}

// 3. Gerenciamento do Modal de Autenticação (Login / Cadastro)
function openAuthModal(mode = 'login') {
  const modal = document.getElementById('auth-modal-overlay');
  if (!modal) return;

  const tabLogin = document.getElementById('auth-tab-login');
  const tabSignup = document.getElementById('auth-tab-signup');
  const formLogin = document.getElementById('auth-form-login');
  const formSignup = document.getElementById('auth-form-signup');

  if (mode === 'login') {
    tabLogin?.classList.add('active');
    tabSignup?.classList.remove('active');
    if (formLogin) formLogin.style.display = 'block';
    if (formSignup) formSignup.style.display = 'none';
  } else {
    tabSignup?.classList.add('active');
    tabLogin?.classList.remove('active');
    if (formSignup) formSignup.style.display = 'block';
    if (formLogin) formLogin.style.display = 'none';
  }

  modal.style.display = 'flex';
}

function closeAuthModal() {
  const modal = document.getElementById('auth-modal-overlay');
  if (modal) modal.style.display = 'none';
}

function bindAuthModalEvents() {
  const modal = document.getElementById('auth-modal-overlay');
  const closeBtn = document.getElementById('auth-modal-close');
  const tabLogin = document.getElementById('auth-tab-login');
  const tabSignup = document.getElementById('auth-tab-signup');
  const formLogin = document.getElementById('auth-form-login');
  const formSignup = document.getElementById('auth-form-signup');

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      if (V2Auth.getCurrentUser()) closeAuthModal();
    });
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal && V2Auth.getCurrentUser()) closeAuthModal();
    });
  }

  if (tabLogin && tabSignup) {
    tabLogin.addEventListener('click', () => openAuthModal('login'));
    tabSignup.addEventListener('click', () => openAuthModal('signup'));
  }

  for (const [buttonId, action, message] of [
    ['btn-reset-password', () => V2Auth.resetPassword(document.getElementById('login-email').value),
      'Se houver uma conta para este e-mail, você receberá as instruções para redefinir a senha.'],
    ['btn-verify-email', () => V2Auth.verifyEmail(
      document.getElementById('login-email').value, document.getElementById('login-password').value),
      'Confira seu e-mail e clique no link de verificação. Depois, entre novamente.']
  ]) {
    const button = document.getElementById(buttonId);
    if (button) button.addEventListener('click', async () => {
      button.disabled = true;
      try { await action(); alert(message); }
      catch (error) { alert(error.message || 'Não foi possível concluir.'); }
      finally { button.disabled = false; }
    });
  }

  // Submit Login
  if (formLogin) {
    formLogin.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const pass = document.getElementById('login-password').value;
      const submitBtn = formLogin.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Autenticando no Firebase...';
      }

      try {
        const user = await V2Auth.login(email, pass);
        closeAuthModal();
        renderUserBadge();
        updateProposalsCountBadge();
        showV2Toast(`Bem-vindo de volta, ${user.name}!`);
      } catch (err) {
        alert(err.message || 'Falha ao autenticar.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Entrar no Gerador de Propostas ➔';
        }
      }
    });
  }

  // Submit Cadastro
  if (formSignup) {
    formSignup.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('signup-name').value;
      const email = document.getElementById('signup-email').value;
      const phone = document.getElementById('signup-phone').value;
      const password = document.getElementById('signup-password').value;

      // Validação Obrigatória de Área Comercial (Múltipla Escolha)
      const checkedAreas = Array.from(document.querySelectorAll('input[name="signup-area"]:checked')).map(el => el.value);
      if (checkedAreas.length === 0) {
        alert('Por favor, selecione de qual área você é (Inside Sales, Key Account, Projetos ou Outside Sales).');
        return;
      }

      const title = checkedAreas.join(' / ');
      const submitBtn = formSignup.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Criando conta no Firebase...';
      }

      try {
        const user = await V2Auth.signUp({ name, email, phone, title, areas: checkedAreas, password });
        closeAuthModal();
        renderUserBadge();
        updateProposalsCountBadge();
        showV2Toast(`Conta criada com sucesso! Olá, ${user.name} (${title}).`);
      } catch (err) {
        alert(err.message || 'Falha ao criar conta.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Criar Conta e Acessar ➔';
        }
      }
    });
  }
}

// 4. Salvar Proposta no Banco de Dados
async function saveCurrentProposal() {
  const currentUser = V2Auth.getCurrentUser();
  if (!currentUser) {
    alert('Por favor, faça login ou crie sua conta para salvar suas propostas no sistema.');
    openAuthModal('login');
    return;
  }

  const totals = calculateTotals();

  const proposalPayload = {
    id: currentEditingProposalId || undefined,
    clientName: state.client.name || 'Cliente Sem Razão Social',
    clientCity: state.client.city || '',
    proposalNumber: state.proposal.number || ('PROP-' + new Date().getFullYear() + '/0001'),
    proposalDate: state.proposal.date || new Date().toISOString().split('T')[0],
    totalValue: totals.finalTotal,
    stateData: JSON.parse(JSON.stringify(state))
  };

  try {
    const saved = await V2DB.saveProposal(proposalPayload);
    currentEditingProposalId = saved.id;
    updateEditingBanner();
    updateProposalsCountBadge();
    showV2Toast(`Proposta ${saved.proposalNumber} salva com sucesso!`);
  } catch (err) {
    alert(err.message || 'Erro ao salvar proposta.');
  }
}

function updateEditingBanner() {
  const banner = document.getElementById('editing-banner');
  const numSpan = document.getElementById('editing-prop-number');
  const cliSpan = document.getElementById('editing-prop-client');
  if (!banner || !numSpan) return;

  if (currentEditingProposalId) {
    numSpan.textContent = state.proposal.number || 'Proposta Ativa';
    if (cliSpan) cliSpan.textContent = state.client.name || 'Cliente';
    banner.style.display = 'flex';
  } else {
    banner.style.display = 'none';
  }
}

function cancelEditingProposal() {
  currentEditingProposalId = null;
  updateEditingBanner();
}

// 5. Gerenciamento e Bindings do Painel de Propostas
function bindProposalsManagerEvents() {
  // Botão Salvar no Topo
  const btnSave = document.getElementById('btn-save-proposal');
  if (btnSave) {
    btnSave.addEventListener('click', saveCurrentProposal);
  }

  // Ações do Banner de Edição
  const btnSaveChanges = document.getElementById('btn-save-changes');
  if (btnSaveChanges) btnSaveChanges.addEventListener('click', saveCurrentProposal);

  const btnSaveAsNew = document.getElementById('btn-save-as-new');
  if (btnSaveAsNew) {
    btnSaveAsNew.addEventListener('click', () => {
      currentEditingProposalId = null;
      if (state.proposal) {
        state.proposal.number = (state.proposal.number || 'PROP') + '-NOVA';
        populateFormFields();
      }
      saveCurrentProposal();
    });
  }

  const btnCancelEdit = document.getElementById('btn-cancel-edit');
  if (btnCancelEdit) btnCancelEdit.addEventListener('click', cancelEditingProposal);

  // Botão Abrir Histórico de Propostas
  const btnOpenProposals = document.getElementById('btn-open-proposals-modal');
  if (btnOpenProposals) {
    btnOpenProposals.addEventListener('click', () => {
      const currentUser = V2Auth.getCurrentUser();
      if (!currentUser) {
        openAuthModal('login');
        return;
      }
      openProposalsModal();
    });
  }

  // Fechar Modal de Propostas
  const closeBtn = document.getElementById('proposals-modal-close');
  const modal = document.getElementById('proposals-modal-overlay');
  if (closeBtn) closeBtn.addEventListener('click', closeProposalsModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProposalsModal();
    });
  }

  // Filtros
  const searchInput = document.getElementById('proposals-filter-query');
  if (searchInput) {
    searchInput.addEventListener('input', () => renderProposalsGrid());
  }

  const statusSelect = document.getElementById('proposals-filter-status');
  if (statusSelect) {
    statusSelect.addEventListener('change', () => renderProposalsGrid());
  }

  const areaSelect = document.getElementById('proposals-filter-area');
  if (areaSelect) {
    areaSelect.addEventListener('change', () => renderProposalsGrid());
  }

  const sellerSelect = document.getElementById('proposals-filter-seller');
  if (sellerSelect) {
    sellerSelect.addEventListener('change', () => renderProposalsGrid());
  }

  // Botão expandir/recolher painéis de insights do Admin
  const btnToggleDashboard = document.getElementById('btn-toggle-admin-dashboard');
  if (btnToggleDashboard) {
    btnToggleDashboard.addEventListener('click', () => {
      const panels = document.getElementById('admin-insights-panels');
      const label = document.getElementById('admin-dashboard-toggle-label');
      if (!panels) return;
      const isHidden = panels.style.display === 'none';
      panels.style.display = isHidden ? 'grid' : 'none';
      if (label) label.textContent = isHidden ? 'Ocultar Insights' : 'Mostrar Insights';
    });
  }
}

function openProposalsModal() {
  const modal = document.getElementById('proposals-modal-overlay');
  if (!modal) return;

  const currentUser = V2Auth.getCurrentUser();
  const title = document.getElementById('proposals-modal-title-text');
  const adminMetrics = document.getElementById('admin-metrics-container');
  const sellerFilterWrap = document.getElementById('seller-filter-wrap');
  const areaSelect = document.getElementById('proposals-filter-area');
  const btnToggleDashboard = document.getElementById('btn-toggle-admin-dashboard');

  if (currentUser && currentUser.role === 'admin') {
    if (title) title.innerHTML = '📊 Gestão Central de Propostas Comerciais <span style="font-size: 0.8rem; font-weight: 700; color: #fbbf24; background: rgba(245, 158, 11, 0.15); padding: 3px 8px; border-radius: 4px; margin-left: 8px;">VISÃO ADMIN</span>';
    if (adminMetrics) adminMetrics.style.display = 'block';
    if (btnToggleDashboard) btnToggleDashboard.style.display = 'inline-flex';
    if (areaSelect) areaSelect.style.display = 'inline-block';
    if (sellerFilterWrap) {
      sellerFilterWrap.style.display = 'flex';
      populateSellerFilterOptions(null);
    }
  } else if (currentUser && currentUser.role === 'gestor' && currentUser.managedArea) {
    if (title) title.innerHTML = `📊 Gestão Comercial — ${currentUser.managedArea} <span style="font-size: 0.8rem; font-weight: 700; color: #38bdf8; background: rgba(56, 189, 248, 0.15); padding: 3px 8px; border-radius: 4px; margin-left: 8px;">GESTOR DE ÁREA</span>`;
    if (adminMetrics) adminMetrics.style.display = 'block';
    if (btnToggleDashboard) btnToggleDashboard.style.display = 'inline-flex';
    if (areaSelect) {
      areaSelect.value = currentUser.managedArea;
      areaSelect.style.display = 'none';
    }
    if (sellerFilterWrap) {
      sellerFilterWrap.style.display = 'flex';
      populateSellerFilterOptions(currentUser.managedArea);
    }
  } else {
    if (title) title.innerHTML = '📂 Minhas Propostas Geradas';
    if (adminMetrics) adminMetrics.style.display = 'none';
    if (btnToggleDashboard) btnToggleDashboard.style.display = 'none';
    if (sellerFilterWrap) sellerFilterWrap.style.display = 'none';
  }

  modal.style.display = 'flex';
  renderProposalsGrid();
}

function closeProposalsModal() {
  const modal = document.getElementById('proposals-modal-overlay');
  if (modal) modal.style.display = 'none';
}

function populateSellerFilterOptions(areaFilter = null) {
  const select = document.getElementById('proposals-filter-seller');
  if (!select) return;

  const sellers = V2DB.getAllSellers(areaFilter);
  let html = `<option value="all">${areaFilter ? `Todos de ${areaFilter}` : 'Todos os Vendedores'}</option>`;
  sellers.forEach(s => {
    const areaBadge = (!areaFilter && s.title) ? ` — ${s.title}` : '';
    html += `<option value="${s.id}">${s.name}${areaBadge}</option>`;
  });
  select.innerHTML = html;
}

// 6. Renderização da Lista de Propostas Salvas
function renderProposalsGrid() {
  const container = document.getElementById('proposals-grid-container');
  if (!container) return;

  const currentUser = V2Auth.getCurrentUser();
  const isGestor = currentUser && currentUser.role === 'gestor' && currentUser.managedArea;

  const query = document.getElementById('proposals-filter-query')?.value || '';
  const status = document.getElementById('proposals-filter-status')?.value || 'all';
  const area = isGestor ? currentUser.managedArea : (document.getElementById('proposals-filter-area')?.value || 'all');
  const sellerId = document.getElementById('proposals-filter-seller')?.value || 'all';

  const proposals = V2DB.getProposals({ query, status, area, sellerId });

  // Atualiza métricas se for Admin ou Gestor de Área
  if (currentUser && (currentUser.role === 'admin' || isGestor)) {
    updateAdminMetrics(proposals);
  }

  if (proposals.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #94a3b8;">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom: 12px; opacity: 0.5;">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
        </svg>
        <div style="font-size: 1.1rem; font-weight: 700; color: #fff;">Nenhuma proposta encontrada</div>
        <div style="font-size: 0.85rem; margin-top: 4px;">Clique em "Salvar Proposta" no topo para arquivar seus orçamentos no sistema.</div>
      </div>
    `;
    return;
  }

  container.innerHTML = proposals.map(p => {
    const isOwner = currentUser && V2DB.canUserManageProposal(currentUser, p);
    const isCurrentlyEditing = currentEditingProposalId === p.id;

    return `
      <div class="proposal-item-card" style="${isCurrentlyEditing ? 'border-color: #22c55e; box-shadow: 0 0 15px rgba(34, 197, 94, 0.2);' : ''}">
        <div>
          <div class="pic-header">
            <div>
              <div class="pic-number">${p.proposalNumber}</div>
              <div class="pic-client-name">${p.clientName}</div>
              ${p.clientCity ? `<div class="pic-client-city">📍 ${p.clientCity}</div>` : ''}
            </div>
            <div>
              ${getStatusBadgeHtml(p.status, p.id)}
            </div>
          </div>

          <div style="margin-top: 12px; font-size: 0.78rem; color: #64748b; display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
            <span>Vendedor: <strong style="color: #cbd5e1;">${p.userName || 'Consultor'}</strong></span>
            ${p.userArea ? `<span style="background: rgba(229,9,20,0.14); color: #ff4d58; font-weight: 700; padding: 2px 6px; border-radius: 4px; font-size: 0.68rem;">${p.userArea}</span>` : ''}
          </div>
        </div>

        <div>
          <div class="pic-meta-row">
            <span>Data: ${formatDateExtenso(p.proposalDate)}</span>
            <span class="pic-total-val">${formatBRL(p.totalValue)}</span>
          </div>

          <div class="pic-actions">
            <button class="btn btn-primary btn-sm btn-edit-proposal" data-id="${p.id}" title="Carregar no editor para alterar itens e preços">
              ✏️ Editar
            </button>
            <button class="btn btn-secondary btn-sm btn-duplicate-proposal" data-id="${p.id}" title="Duplicar proposta como nova">
              📋 Duplicar
            </button>
            ${isOwner ? `
              <button class="btn btn-secondary btn-sm btn-delete-proposal" data-id="${p.id}" style="color: #ef4444; border-color: rgba(239, 68, 68, 0.3);" title="Excluir proposta">
                🗑️
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Binds dos botões dos cards
  container.querySelectorAll('.btn-edit-proposal').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      loadProposalForEditing(id);
    });
  });

  container.querySelectorAll('.btn-duplicate-proposal').forEach(btn => {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      try {
        await V2DB.duplicateProposal(btn.getAttribute('data-id'));
        renderProposalsGrid();
        updateProposalsCountBadge();
        showV2Toast('Proposta duplicada com sucesso!');
      } catch (error) { alert(error.message || 'Erro ao duplicar proposta.'); }
      finally { btn.disabled = false; }
    });
  });

  container.querySelectorAll('.btn-delete-proposal').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-id');
      if (!confirm('Tem certeza que deseja excluir esta proposta do histórico?')) return;
      btn.disabled = true;
      try {
        await V2DB.deleteProposal(id);
        if (currentEditingProposalId === id) cancelEditingProposal();
        renderProposalsGrid();
        updateProposalsCountBadge();
        showV2Toast('Proposta excluída.');
      } catch (error) { alert(error.message || 'Erro ao excluir proposta.'); }
      finally { btn.disabled = false; }
    });
  });

  container.querySelectorAll('.status-select-action').forEach(select => {
    select.addEventListener('change', async (e) => {
      select.disabled = true;
      try {
        await V2DB.updateStatus(e.target.getAttribute('data-id'), e.target.value);
        showV2Toast('Status da proposta atualizado.');
      } catch (error) { alert(error.message || 'Erro ao atualizar status.'); }
      finally { select.disabled = false; renderProposalsGrid(); }
    });
  });
}

function getStatusBadgeHtml(status, id) {
  const map = {
    draft: { label: 'Rascunho', class: 'status-draft' },
    sent: { label: 'Enviada', class: 'status-sent' },
    approved: { label: 'Aprovada', class: 'status-approved' },
    rejected: { label: 'Recusada', class: 'status-rejected' }
  };
  const s = map[status] || map.sent;

  return `
    <select class="status-select-action status-badge ${s.class}" data-id="${id}" style="cursor: pointer; border: none; font-size: 0.72rem; padding: 4px 8px; border-radius: 12px; font-weight: 800;">
      <option value="sent" ${status === 'sent' ? 'selected' : ''}>Enviada</option>
      <option value="draft" ${status === 'draft' ? 'selected' : ''}>Rascunho</option>
      <option value="approved" ${status === 'approved' ? 'selected' : ''}>✓ Aprovada</option>
      <option value="rejected" ${status === 'rejected' ? 'selected' : ''}>✕ Recusada</option>
    </select>
  `;
}

function updateAdminMetrics(proposals) {
  const totalCountEl = document.getElementById('metric-total-count');
  const statusBreakdownEl = document.getElementById('metric-status-breakdown');
  const totalValEl = document.getElementById('metric-total-value');
  const avgTicketEl = document.getElementById('metric-avg-ticket');
  const approvedValEl = document.getElementById('metric-approved-value');
  const winRateEl = document.getElementById('metric-win-rate');
  const totalDiscountEl = document.getElementById('metric-total-discount');
  const avgDiscountPctEl = document.getElementById('metric-avg-discount-pct');

  if (!totalCountEl) return;

  // 1. KPIs baseados nas propostas filtradas atualmente
  const totalCount = proposals.length;
  let totalSum = 0;
  let approvedSum = 0;
  let approvedCount = 0;
  let sentCount = 0;
  let draftCount = 0;
  let rejectedCount = 0;
  let totalDiscountSum = 0;
  let totalOriginalSum = 0;

  proposals.forEach(p => {
    const val = p.totalValue || 0;
    totalSum += val;

    if (p.status === 'approved') {
      approvedSum += val;
      approvedCount++;
    } else if (p.status === 'rejected') {
      rejectedCount++;
    } else if (p.status === 'draft') {
      draftCount++;
    } else {
      sentCount++;
    }

    // Cálculo de descontos concedidos na proposta
    if (p.stateData && Array.isArray(p.stateData.catalog)) {
      let propOriginal = 0;
      let propDisc = 0;
      p.stateData.catalog.forEach(item => {
        const list = Array.isArray(item.products) ? item.products : [item];
        list.forEach(prod => {
          const qty = Number(prod.quantity ?? prod.qty ?? 1);
          if (prod.selected && qty > 0) {
            const unitPrice = Number(prod.defaultPrice ?? prod.price ?? 0);
            const unitDisc = Number(prod.defaultDiscount ?? prod.discount ?? 0);
            propOriginal += unitPrice * qty;
            propDisc += unitDisc * qty;
          }
        });
      });
      totalOriginalSum += propOriginal;
      const discVal = p.discountValue || propDisc || 0;
      if (discVal > 0) {
        totalDiscountSum += discVal;
      } else if (propOriginal > val && val > 0) {
        totalDiscountSum += (propOriginal - val);
      }
    }
  });

  const avgTicket = totalCount > 0 ? (totalSum / totalCount) : 0;
  const winRate = totalCount > 0 ? ((approvedCount / totalCount) * 100) : 0;
  const avgDiscPct = totalOriginalSum > 0 ? ((totalDiscountSum / totalOriginalSum) * 100) : 0;

  totalCountEl.textContent = totalCount;
  if (statusBreakdownEl) {
    statusBreakdownEl.innerHTML = `<span style="color:#60a5fa;">${sentCount} env</span> • <span style="color:#4ade80;">${approvedCount} aprov</span> • <span style="color:#f87171;">${rejectedCount} rec</span> • <span>${draftCount} rasc</span>`;
  }
  if (totalValEl) totalValEl.textContent = formatBRL(totalSum);
  if (avgTicketEl) avgTicketEl.textContent = formatBRL(avgTicket);
  if (approvedValEl) approvedValEl.textContent = formatBRL(approvedSum);
  if (winRateEl) winRateEl.textContent = `${winRate.toFixed(1)}% (${approvedCount}/${totalCount})`;
  if (totalDiscountEl) totalDiscountEl.textContent = formatBRL(totalDiscountSum);
  if (avgDiscountPctEl) avgDiscountPctEl.textContent = `${avgDiscPct.toFixed(1)}%`;

  // 2. Painéis de Insights (Admin vê comparativo de todas as Áreas; Gestor vê somente sua própria Área + Funil de Status da Área)
  const currentUser = V2Auth.getCurrentUser();
  const isGestor = currentUser && currentUser.role === 'gestor' && currentUser.managedArea;
  const allProposals = V2DB.getProposals({});
  const allUsers = V2DB.getAllSellers(isGestor ? currentUser.managedArea : null);
  const userAreaLookup = {};
  V2DB.getAllSellers().forEach(u => {
    if (u.id && u.title) userAreaLookup[u.id] = u.title;
  });

  // 2A. Desempenho por Área Comercial
  const officialAreas = isGestor
    ? [currentUser.managedArea]
    : ['Inside Sales', 'Key Account', 'Projetos', 'Outside Sales'];

  const areaStats = {};
  officialAreas.forEach(a => {
    areaStats[a] = { count: 0, value: 0, approved: 0 };
  });

  allProposals.forEach(p => {
    const areaName = isGestor ? currentUser.managedArea : (p.userArea || userAreaLookup[p.userId] || 'Outros');
    if (!areaStats[areaName]) {
      areaStats[areaName] = { count: 0, value: 0, approved: 0 };
    }
    areaStats[areaName].count++;
    areaStats[areaName].value += (p.totalValue || 0);
    if (p.status === 'approved') areaStats[areaName].approved++;
  });

  const maxAreaCount = Math.max(1, ...Object.values(areaStats).map(s => s.count));
  const currentAreaFilter = document.getElementById('proposals-filter-area')?.value || 'all';
  const areasListEl = document.getElementById('insight-areas-list');

  if (areasListEl) {
    const areaColors = {
      'Inside Sales': '#3b82f6',
      'Key Account': '#a855f7',
      'Projetos': '#f59e0b',
      'Outside Sales': '#22c55e'
    };

    if (isGestor) {
      // Para Gestor de Área: mostra o consolidado da sua área + funil por status da sua equipe
      const st = areaStats[currentUser.managedArea] || { count: 0, value: 0, approved: 0 };
      const barColor = areaColors[currentUser.managedArea] || '#38bdf8';
      const statusRows = [
        { key: 'sent', label: 'Enviadas ao Cliente', color: '#3b82f6', count: sentCount, val: proposals.filter(p => !p.status || p.status === 'sent').reduce((acc, x) => acc + (x.totalValue || 0), 0) },
        { key: 'approved', label: '✓ Aprovadas (Fechadas)', color: '#22c55e', count: approvedCount, val: approvedSum },
        { key: 'draft', label: 'Em Rascunho', color: '#94a3b8', count: draftCount, val: proposals.filter(p => p.status === 'draft').reduce((acc, x) => acc + (x.totalValue || 0), 0) },
        { key: 'rejected', label: '✕ Recusadas', color: '#ef4444', count: rejectedCount, val: proposals.filter(p => p.status === 'rejected').reduce((acc, x) => acc + (x.totalValue || 0), 0) }
      ];
      const maxStCount = Math.max(1, totalCount);

      areasListEl.innerHTML = `
        <div class="insight-row-item" style="border-color: ${barColor}; background: rgba(56, 189, 248, 0.08);">
          <div class="insight-row-top">
            <span class="insight-row-name">
              <span style="width: 8px; height: 8px; border-radius: 50%; background: ${barColor}; display: inline-block;"></span>
              <span>Área: ${currentUser.managedArea}</span>
            </span>
            <div class="insight-row-stats">
              <span style="color: #fff; font-weight: 800;">${formatBRL(st.value)}</span>
              <span class="insight-badge-count">${st.count} prop (100%)</span>
            </div>
          </div>
          <div class="insight-progress-bar">
            <div class="insight-progress-fill" style="width: 100%; background: ${barColor};"></div>
          </div>
        </div>
        ${statusRows.map(sr => {
          const w = Math.round((sr.count / maxStCount) * 100);
          return `
            <div class="insight-row-item">
              <div class="insight-row-top">
                <span class="insight-row-name" style="font-size: 0.76rem; color: #cbd5e1;">
                  <span style="width: 6px; height: 6px; border-radius: 50%; background: ${sr.color}; display: inline-block;"></span>
                  ${sr.label}
                </span>
                <div class="insight-row-stats">
                  <span style="color: #94a3b8;">${formatBRL(sr.val)}</span>
                  <span class="insight-badge-count">${sr.count}</span>
                </div>
              </div>
              <div class="insight-progress-bar">
                <div class="insight-progress-fill" style="width: ${w}%; background: ${sr.color};"></div>
              </div>
            </div>
          `;
        }).join('')}
      `;
    } else {
      const sortedAreas = Object.keys(areaStats).sort((a, b) => areaStats[b].count - areaStats[a].count || areaStats[b].value - areaStats[a].value);

      areasListEl.innerHTML = sortedAreas.map(areaName => {
        const st = areaStats[areaName];
        const pctWidth = Math.round((st.count / maxAreaCount) * 100);
        const sharePct = allProposals.length > 0 ? Math.round((st.count / allProposals.length) * 100) : 0;
        const barColor = areaColors[areaName] || '#64748b';
        const isSelected = currentAreaFilter === areaName;

        return `
          <div class="insight-row-item clickable-insight" data-area="${areaName}" style="${isSelected ? 'border-color: #E50914; background: rgba(229, 9, 20, 0.12);' : ''}" title="Clique para filtrar propostas da área ${areaName}">
            <div class="insight-row-top">
              <span class="insight-row-name">
                <span style="width: 8px; height: 8px; border-radius: 50%; background: ${barColor}; display: inline-block;"></span>
                ${areaName}
                ${isSelected ? '<span style="font-size:0.65rem; color:#ff4d58; font-weight:800;">(FILTRADO)</span>' : ''}
              </span>
              <div class="insight-row-stats">
                <span style="color: #94a3b8; font-weight: 600;">${formatBRL(st.value)}</span>
                <span class="insight-badge-count">${st.count} prop (${sharePct}%)</span>
              </div>
            </div>
            <div class="insight-progress-bar">
              <div class="insight-progress-fill" style="width: ${pctWidth}%; background: ${barColor};"></div>
            </div>
          </div>
        `;
      }).join('');

      // Clique na Área filtra automaticamente (ou limpa o filtro se clicar novamente)
      areasListEl.querySelectorAll('.clickable-insight').forEach(row => {
        row.addEventListener('click', () => {
          const clickedArea = row.getAttribute('data-area');
          const areaSelect = document.getElementById('proposals-filter-area');
          if (areaSelect) {
            areaSelect.value = (areaSelect.value === clickedArea) ? 'all' : clickedArea;
            renderProposalsGrid();
          }
        });
      });
    }
  }

  // 2B. Ranking de Consultores / Vendedores (inclui membros cadastrados do time da área)
  const sellersListEl = document.getElementById('insight-sellers-list');
  if (sellersListEl) {
    const sellerMap = {};
    if (isGestor) {
      allUsers.forEach(u => {
        if (u.id) {
          sellerMap[u.id] = { id: u.id, name: u.name || 'Consultor', area: currentUser.managedArea, count: 0, value: 0, approvedCount: 0 };
        }
      });
    }
    proposals.forEach(p => {
      const sKey = p.userId || p.userName || 'desconhecido';
      const sName = p.userName || 'Consultor';
      const sArea = p.userArea || userAreaLookup[p.userId] || (isGestor ? currentUser.managedArea : '');
      if (!sellerMap[sKey]) {
        sellerMap[sKey] = { id: p.userId || '', name: sName, area: sArea, count: 0, value: 0, approvedCount: 0 };
      }
      sellerMap[sKey].count++;
      sellerMap[sKey].value += (p.totalValue || 0);
      if (p.status === 'approved') sellerMap[sKey].approvedCount++;
    });

    const sortedSellers = Object.values(sellerMap).sort((a, b) => b.value - a.value || b.count - a.count);
    const maxSellerVal = Math.max(1, ...sortedSellers.map(s => s.value));

    if (sortedSellers.length === 0) {
      sellersListEl.innerHTML = `<div style="color: #64748b; font-size: 0.78rem; text-align: center; padding: 18px 0;">Nenhum dado para o filtro atual.</div>`;
    } else {
      sellersListEl.innerHTML = sortedSellers.map((s, idx) => {
        const pct = Math.round((s.value / maxSellerVal) * 100);
        const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}º`;
        return `
          <div class="insight-row-item">
            <div class="insight-row-top">
              <span class="insight-row-name">
                <span>${medal}</span>
                <span>${s.name}</span>
                ${s.area ? `<span style="font-size: 0.65rem; padding: 1px 5px; border-radius: 4px; background: rgba(255,255,255,0.06); color: #94a3b8;">${s.area}</span>` : ''}
              </span>
              <div class="insight-row-stats">
                <span style="color: #22c55e; font-weight: 700;">${formatBRL(s.value)}</span>
                <span class="insight-badge-count">${s.count} prop</span>
              </div>
            </div>
            <div class="insight-progress-bar">
              <div class="insight-progress-fill" style="width: ${pct}%; background: linear-gradient(90deg, #E50914, #f59e0b);"></div>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // 2C. Equipamentos Mais Cotados nas Propostas
  const productsListEl = document.getElementById('insight-products-list');
  if (productsListEl) {
    const prodMap = {};
    proposals.forEach(p => {
      if (!p.stateData || !Array.isArray(p.stateData.catalog)) return;
      p.stateData.catalog.forEach(item => {
        const list = Array.isArray(item.products) ? item.products : [item];
        list.forEach(prod => {
          const qty = Number(prod.quantity ?? prod.qty ?? 1);
          if (prod.selected && qty > 0) {
            const key = prod.id || prod.code || prod.name;
            if (!prodMap[key]) {
              prodMap[key] = { name: prod.name, code: prod.code || '', qty: 0, proposalsCount: 0, revenue: 0 };
            }
            const unitPrice = Number(prod.defaultPrice ?? prod.price ?? 0);
            const unitDisc = Number(prod.defaultDiscount ?? prod.discount ?? 0);
            prodMap[key].qty += qty;
            prodMap[key].proposalsCount += 1;
            prodMap[key].revenue += (unitPrice - unitDisc) * qty;
          }
        });
      });
    });

    const sortedProds = Object.values(prodMap).sort((a, b) => b.qty - a.qty || b.proposalsCount - a.proposalsCount).slice(0, 6);
    const maxProdQty = Math.max(1, ...sortedProds.map(item => item.qty));

    if (sortedProds.length === 0) {
      productsListEl.innerHTML = `<div style="color: #64748b; font-size: 0.78rem; text-align: center; padding: 18px 0;">Nenhum equipamento cotado nas propostas filtradas.</div>`;
    } else {
      productsListEl.innerHTML = sortedProds.map(item => {
        const pct = Math.round((item.qty / maxProdQty) * 100);
        return `
          <div class="insight-row-item">
            <div class="insight-row-top">
              <span class="insight-row-name" style="font-size: 0.76rem;">
                ${item.code ? `<span style="color: #f87171; font-weight: 800;">[${item.code}]</span>` : ''}
                <span>${item.name}</span>
              </span>
              <div class="insight-row-stats">
                <span style="color: #94a3b8; font-size: 0.72rem;">em ${item.proposalsCount} prop</span>
                <span class="insight-badge-count" style="background: rgba(34, 197, 94, 0.15); color: #4ade80;">${item.qty} un.</span>
              </div>
            </div>
            <div class="insight-progress-bar">
              <div class="insight-progress-fill" style="width: ${pct}%; background: #22c55e;"></div>
            </div>
          </div>
        `;
      }).join('');
    }
  }
}

// 7. CARREGAR PROPOSTA NO GERADOR PARA EDIÇÃO
function loadProposalForEditing(id) {
  const prop = V2DB.getProposalById(id);
  if (!prop || !prop.stateData) {
    alert('Não foi possível carregar os dados desta proposta.');
    return;
  }

  // Restaura o estado da proposta completo
  state.client = JSON.parse(JSON.stringify(prop.stateData.client || {}));
  state.proposal = JSON.parse(JSON.stringify(prop.stateData.proposal || {}));
  state.terms = JSON.parse(JSON.stringify(prop.stateData.terms || {}));
  state.company = JSON.parse(JSON.stringify(prop.stateData.company || {}));
  state.catalog = JSON.parse(JSON.stringify(prop.stateData.catalog || []));
  state.services = JSON.parse(JSON.stringify(prop.stateData.services || []));

  currentEditingProposalId = prop.id;

  // Atualiza os formulários e o documento renderizado
  populateFormFields();
  renderProductsEditor();
  renderServicesEditor();
  renderProposalDocument();
  updateEditingBanner();

  closeProposalsModal();
  showV2Toast(`Proposta ${prop.proposalNumber} carregada no editor! Você já pode alterar qualquer item.`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Toast Notifier Rápido
function showV2Toast(msg) {
  let toast = document.getElementById('v2-toast-notification');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'v2-toast-notification';
    toast.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #141824;
      border: 1px solid #E50914;
      color: #ffffff;
      padding: 12px 20px;
      border-radius: 8px;
      font-size: 0.88rem;
      font-weight: 700;
      box-shadow: 0 10px 25px rgba(0,0,0,0.6);
      z-index: 99999;
      display: flex;
      align-items: center;
      gap: 10px;
      transition: all 0.3s ease;
      opacity: 0;
      transform: translateY(20px);
    `;
    document.body.appendChild(toast);
  }

  toast.innerHTML = `<span>✓</span> <span>${msg}</span>`;
  toast.style.opacity = '1';
  toast.style.transform = 'translateY(0)';

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
  }, 3500);
}



