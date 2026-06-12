import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const API_URL = 'http://localhost:3001/api';

export const usePosStore = create(
  persist(
    (set: any, get: any) => ({
      theme: 'day',
      toggleTheme: () => set((state: any) => ({ theme: state.theme === 'day' ? 'dark' : 'day' })),

      staffList: [],
      fetchStaff: async (outletId: string) => {
        try {
          const res = await fetch(`${API_URL}/auth/staff/${outletId}`);
          const data = await res.json();
          if (data.success) set({ staffList: data.data });
        } catch (e) { console.error(e); }
      },

      currentUser: null as any,
      setCurrentUser: (user: any) => set({ currentUser: user }),

      loginSel: null as any,
      setLoginSel: (staff: any) => set({ loginSel: staff }),

      login: async (userId: string, pin: string) => {
        try {
          const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, pin })
          });
          return await res.json();
        } catch (e) { return { success: false, error: 'Network error' }; }
      },

      activeShift: null,
      setActiveShift: (shift: any) => set({ activeShift: shift }),
      fetchActiveShift: async (outletId: string) => {
        try {
          const res = await fetch(`${API_URL}/shifts/active/${outletId}`);
          const data = await res.json();
          if (data.success) set({ activeShift: data.data });
        } catch (e) { console.error(e); }
      },
      openShift: async (outletId: string, userId: string, openingCash: number) => {
        try {
          const res = await fetch(`${API_URL}/shifts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ outletId, userId, openingCash })
          });
          const data = await res.json();
          if (data.success) {
            set({ activeShift: data.data });
          }
          return data;
        } catch (e) { return { success: false, error: 'Network error' }; }
      },
      closeShift: async (shiftId: string, closingCash: number) => {
        try {
          const res = await fetch(`${API_URL}/shifts/${shiftId}/close`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ closingCash })
          });
          const data = await res.json();
          if (data.success) {
            set({ activeShift: null, currentUser: null, loginSel: null });
          }
          return data;
        } catch (e) { return { success: false, error: 'Network error' }; }
      },

      cats: [],
      menu: [],
      fetchMenu: async (outletId: string) => {
        try {
          const res = await fetch(`${API_URL}/menu/outlet/${outletId}`);
          const data = await res.json();
          if (data.success) {
            set({ cats: data.data.categories, menu: data.data.items });
          }
        } catch (e) { console.error(e); }
      },

      activeTab: 'pos',
      setActiveTab: (tab: string) => set({ activeTab: tab }),

      curCat: 'main',
      setCurCat: (cat: string) => set({ curCat: cat }),

      favorites: new Set<number>(),
      toggleFav: (id: number) => {
        const favs = new Set(get().favorites);
        if (favs.has(id)) favs.delete(id);
        else favs.add(id);
        set({ favorites: favs });
      },

      searchMenuQ: '',
      setSearchMenuQ: (q: string) => set({ searchMenuQ: q }),

      cart: [] as any[],
      setCart: (newCart: any[]) => set({ cart: newCart }),
      addCartItem: (item: any) => set((state: any) => {
        const exIdx = state.cart.findIndex((i: any) => i.id === item.id && !i.cartKey.includes('_'));
        if (exIdx >= 0 && !item.selectedOpts) {
          const newCart = [...state.cart];
          newCart[exIdx].qty++;
          return { cart: newCart };
        }
        return { cart: [...state.cart, item] };
      }),
      updateCartQty: (cartKey: string, delta: number) => set((state: any) => {
        const newCart = [...state.cart];
        const idx = newCart.findIndex((i: any) => i.cartKey === cartKey);
        if (idx >= 0) {
          newCart[idx].qty += delta;
          if (newCart[idx].qty <= 0) newCart.splice(idx, 1);
        }
        return { cart: newCart };
      }),
      updateCartNote: (cartKey: string, note: string) => set((state: any) => {
        const newCart = [...state.cart];
        const idx = newCart.findIndex((i: any) => i.cartKey === cartKey);
        if (idx >= 0) newCart[idx].note = note;
        return { cart: newCart };
      }),
      clearCart: () => set({ cart: [], discount: 0, curMember: null, tableNo: '' }),

      discount: 0,
      setDiscount: (d: number) => set({ discount: d }),

      curMember: null as string | null,
      setCurMember: (m: string | null) => set({ curMember: m }),

      orderType: 'dine',
      setOrderType: (t: string) => {
        const m: any = { 'dine': '', 'take': 'Take Away', 'gofood': 'GoFood', 'grabfood': 'GrabFood', 'shopee': 'ShopeeFood' };
        set({ orderType: t, tableNo: m[t] || '' });
      },

      tableNo: '',
      setTableNo: (t: string) => set({ tableNo: t }),

      history: [],
      refunds: [],
      pettyCashStart: 500000,
      pettyCash: 500000,
      submitOrder: async (orderData: any) => {
        try {
          const res = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
          });
          return await res.json();
        } catch (e) { return { success: false, error: 'Network error' }; }
      },
      verifyManagerPin: async (pin: string, outletId: string) => {
        try {
          const res = await fetch(`${API_URL}/auth/verify-manager-pin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pin, outletId })
          });
          return await res.json();
        } catch (e) { return { success: false, error: 'Network error' }; }
      },
      voidOrder: async (orderId: string, reason: string, voidBy: string) => {
        try {
          const res = await fetch(`${API_URL}/orders/${orderId}/void`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reason, voidBy })
          });
          return await res.json();
        } catch (e) { return { success: false, error: 'Network error' }; }
      },
      fetchHistory: async (shiftId: string) => {
        try {
          const res = await fetch(`${API_URL}/orders/shift/${shiftId}`);
          const data = await res.json();
          if (data.success) {
            const mapped = data.data.map((o: any) => ({
              id: o.id,
              no: o.order_number,
              status: o.status, 
              time: new Date(o.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
              type: o.type,
              table: o.table_number,
              cashier: o.cashier_name || '-',
              method: o.payments_raw ? o.payments_raw.split('|')[0].split(':')[0] : '-',
              total: o.total,
              sub: o.subtotal,
              disc: o.discount_amount,
              tax: 0,
              svc: o.service_charge_amount,
              voidBy: o.void_by,
              voidReason: o.void_reason,
              items: o.items.map((i: any) => ({
                id: i.menu_item_id,
                n: i.name,
                qty: i.quantity,
                p: i.price,
                mods: i.modifier_names ? i.modifier_names.split(', ') : []
              }))
            }));
            set({ history: mapped });
          }
        } catch (e) { console.error(e); }
      },
      addHistory: (txn: any) => set((state: any) => ({ history: [txn, ...state.history] })),
      updateHistory: (id: number, updates: any) => set((state: any) => {
        const newHist = [...state.history];
        const idx = newHist.findIndex((h: any) => h.id === id);
        if (idx >= 0) newHist[idx] = { ...newHist[idx], ...updates };
        return { history: newHist };
      }),
      addRefund: (ref: any) => set((state: any) => ({ 
        refunds: [...state.refunds, ref],
        pettyCash: state.pettyCash - ref.amt
      })),

      histFilter: 'all',
      setHistFilter: (f: string) => set({ histFilter: f }),

      histQ: '',
      setHistQ: (q: string) => set({ histQ: q }),

      selTxn: null as any,
      setSelTxn: (t: any) => set({ selTxn: t }),

      showOptsModalId: null as number | null,
      setShowOptsModalId: (id: number | null) => set({ showOptsModalId: id }),

      showItemNoteKey: null as string | null,
      setShowItemNoteKey: (key: string | null) => set({ showItemNoteKey: key }),

      showPayModal: false,
      setShowPayModal: (show: boolean) => set({ showPayModal: show }),

      showMemModal: false,
      setShowMemModal: (show: boolean) => set({ showMemModal: show }),

      showDiscModal: false,
      setShowDiscModal: (show: boolean) => set({ showDiscModal: show }),

      showVoidModal: false,
      setShowVoidModal: (show: boolean) => set({ showVoidModal: show }),

      showSuccessModal: false,
      setShowSuccessModal: (show: boolean) => set({ showSuccessModal: show }),
      
      showShiftModal: false,
      setShowShiftModal: (show: boolean) => set({ showShiftModal: show }),

      successData: null as any,
      setSuccessData: (data: any) => set({ successData: data }),

      toastMsg: null as { msg: string, type: string } | null,
      toastQueue: [] as { msg: string, type: string, id: number }[],
      showToast: (msg: string, type = 'ok') => set((state: any) => {
        const newQ = [...state.toastQueue, { msg, type, id: Date.now() }];
        if (!state.toastMsg) {
          setTimeout(() => get().dequeueToast(), 2500);
          return { toastMsg: newQ[0], toastQueue: newQ.slice(1) };
        }
        return { toastQueue: newQ };
      }),
      dequeueToast: () => set((state: any) => {
        if (state.toastQueue.length > 0) {
          setTimeout(() => get().dequeueToast(), 2500);
          return { toastMsg: state.toastQueue[0], toastQueue: state.toastQueue.slice(1) };
        }
        return { toastMsg: null };
      })
    }),
    {
      name: 'nashty-pos-storage',
      partialize: (state: any) => ({
        history: state.history,
        refunds: state.refunds,
        pettyCashStart: state.pettyCashStart,
        pettyCash: state.pettyCash,
        cart: state.cart,
        discount: state.discount,
        curMember: state.curMember,
        orderType: state.orderType,
        tableNo: state.tableNo,
        currentUser: state.currentUser,
        theme: state.theme,
      })
    }
  )
);
