/**
 * Payment Override - Integrate with Backend
 * This overrides the doPay function to submit orders to backend
 */

// Override doPay function after page loads
window.addEventListener('DOMContentLoaded', function() {
  console.log('🔧 Overriding payment function for backend integration...');
  
  // Store original function as fallback
  window.originalDoPay = window.doPay;
  
  // New async doPay function
  window.doPay = async function(tot) {
    const btn = document.getElementById('btn-cfm');
    if (btn) {
      btn.innerHTML = 'Memproses...';
      btn.disabled = true;
    }
    
    try {
      const paid = pmSel === 'cash' ? parseInt(cashIn || '0') : tot;
      const chg = Math.max(0, paid - tot);
      let delivNote = '';
      const dni = document.getElementById('delivery-note-inp');
      if (dni) delivNote = dni.value || '';
      const tips = 0;

      // Get calculation
      const { sub, disc, tax, svc, grand } = calcT();
      
      // Prepare order data for backend
      const orderData = {
        orderType: orderType,
        tableNo: document.getElementById('tbl-no')?.value || null,
        items: cart.map(i => {
          let mods = i.selectedOpts ? Object.values(i.selectedOpts).flat() : [];
          if (i.addonNames) {
            mods = mods.concat(i.addonNames.split(', ').map(a => '+' + a));
          }
          
          return {
            id: i.id,
            qty: i.qty,
            p: i.p,
            notes: i.note || null,
            modifiers: mods.map(m => ({ name: m }))
          };
        }),
        subtotal: sub,
        discount: disc,
        tax: tax,
        serviceCharge: svc,
        total: grand,
        paymentMethod: pmSel,
        notes: delivNote || null
      };
      
      // ✅ Submit to backend
      let backendOrder = null;
      try {
        if (window.submitOrderToBackend && window.currentUser) {
          console.log('📤 Submitting order to backend...');
          backendOrder = await window.submitOrderToBackend(orderData);
          console.log('✅ Order submitted successfully:', backendOrder);
        } else {
          console.warn('⚠️  Backend not available, saving locally only');
        }
      } catch (backendError) {
        console.error('❌ Backend submission failed:', backendError);
        // Continue with local save
      }
      
      // ── Save to local HISTORY ──
      const newId = HISTORY.length ? HISTORY[0].id + 1 : 1;
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const PM_LABELS = {
        cash: 'Tunai',
        qris: 'QRIS',
        bca: 'BCA',
        debit: 'Debit',
        gofood: 'GoFood',
        grabfood: 'GrabFood',
        shopee: 'ShopeeFood',
        transfer: 'Transfer'
      };
      
      const txn = {
        id: backendOrder ? backendOrder.id : newId,
        no: backendOrder ? backendOrder.order_number : 'SNY-' + String(newId + 186).padStart(4, '0'),
        table: document.getElementById('tbl-no')?.value || (orderType === 'dine' ? 'T01' : 'TAKE'),
        type: orderType,
        cashier: currentUser ? currentUser.name : 'Kasir',
        time: hh + ':' + mm,
        method: PM_LABELS[pmSel] || pmSel,
        status: 'done',
        sub: sub,
        disc: disc,
        tax: tax,
        svc: svc,
        tips: tips,
        total: grand,
        member: curMember,
        delivNote: delivNote,
        items: cart.map(i => {
          let mods = i.selectedOpts ? Object.values(i.selectedOpts).flat() : [];
          if (i.addonNames) {
            mods = mods.concat(i.addonNames.split(', ').map(a => '+' + a));
          }
          return { id: i.id, n: i.n, qty: i.qty, p: i.p, mods: mods };
        })
      };
      
      HISTORY.unshift(txn);

      // Close payment modal
      document.getElementById('pay-ov')?.remove();
      
      // Show success modal
      showSuccess(grand, chg, delivNote);
      
    } catch (error) {
      console.error('❌ Payment processing error:', error);
      if (btn) {
        btn.innerHTML = 'Konfirmasi Pembayaran';
        btn.disabled = false;
      }
      alert('Terjadi kesalahan saat memproses pembayaran. Silakan coba lagi.');
    }
  };
  
  console.log('✅ Payment function overridden successfully!');
});
