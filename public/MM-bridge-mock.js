/**
 * Moov Money Super App - JSSDK Mock Simulation Layer
 * File: Mini-App/common/mock/mock-ma.js
 * 
 * Conditionally loaded in browser testing environments to simulate window.ma native methods,
 * intercept Fabric Gateway requests client-side, and provide visual PIN/payment overlays.
 */

(function () {
  console.log('%c[MOCK JSSDK] Simulation Layer Enabled', 'color: #e76608; font-weight: bold; font-size: 13px;');

  // 1. Inject styling for mock UI modals (PIN keypad, payment validation)
  const style = document.createElement('style');
  style.innerHTML = `
    .mock-ma-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.65);
      z-index: 10000;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    .mock-ma-box {
      width: 90%;
      max-width: 340px;
      background: #ffffff;
      border-radius: 16px;
      padding: 20px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.25);
      text-align: center;
      color: #333333;
    }
    .mock-ma-header {
      font-size: 16px;
      font-weight: 800;
      color: #0072CE;
      margin-bottom: 12px;
    }
    .mock-ma-header.orange {
      color: #e76608;
    }
    .mock-ma-desc {
      font-size: 12px;
      color: #666666;
      margin-bottom: 20px;
      line-height: 1.4;
    }
    /* PIN Keypad styles */
    .mock-ma-pin-dots {
      display: flex;
      justify-content: center;
      gap: 12px;
      margin-bottom: 20px;
    }
    .mock-ma-pin-dot {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      border: 1.5px solid #cccccc;
      transition: all 0.1s ease;
    }
    .mock-ma-pin-dot.filled {
      background: #e76608;
      border-color: #e76608;
    }
    .mock-ma-keypad {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
    }
    .mock-ma-key {
      background: #f3f4f6;
      border: none;
      border-radius: 8px;
      padding: 15px 0;
      font-size: 18px;
      font-weight: 600;
      color: #374151;
      cursor: pointer;
      active-background: #e5e7eb;
      transition: background 0.1s;
    }
    .mock-ma-key:active {
      background: #e5e7eb;
    }
    .mock-ma-key.special {
      background: #e5e7eb;
      font-size: 13px;
      color: #4b5563;
    }
    .mock-ma-key.special:active {
      background: #d1d5db;
    }
    /* Payment Modal styles */
    .mock-ma-payment-detail {
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 20px;
      text-align: left;
      font-size: 13px;
    }
    .mock-ma-payment-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 6px;
    }
    .mock-ma-payment-row:last-child {
      margin-bottom: 0;
    }
    .mock-ma-payment-lbl {
      color: #666666;
    }
    .mock-ma-payment-val {
      font-weight: 700;
      color: #111111;
    }
    .mock-ma-payment-amount {
      font-size: 20px;
      font-weight: 900;
      color: #e76608;
      text-align: center;
      margin: 15px 0;
    }
    .mock-ma-btn-group {
      display: flex;
      gap: 10px;
    }
    .mock-ma-btn {
      flex: 1;
      padding: 12px 0;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 700;
      border: none;
      cursor: pointer;
    }
    .mock-ma-btn.pay {
      background: #e76608;
      color: #ffffff;
    }
    .mock-ma-btn.pay:active {
      background: #c75506;
    }
    .mock-ma-btn.cancel {
      background: #f3f4f6;
      color: #4b5563;
    }
    .mock-ma-btn.cancel:active {
      background: #e5e7eb;
    }
  `;
  document.head.appendChild(style);

  // 2. Initialize simulated JSSDK window.ma
  const maMock = {
    // A. Native JSSDK API router
    callNativeAPI(method, params, success, fail) {
      console.log(`[MOCK JSSDK] callNativeAPI called: "${method}"`, params);
      
      const successCallback = typeof success === 'function' ? success : (() => {});
      const failCallback = typeof fail === 'function' ? fail : (() => {});

      // 1. SSO Token call
      if (method === 'gethwssostring') {
        setTimeout(() => {
          successCallback({ xm_string_callback_key: 'mock_sso_string_token_' + (localStorage.getItem('cgi_mock_connected_user') || '2250100000676') });
        }, 300);
        return;
      }

      // 2. PIN Validation Modal
      if (method === 'identifyPin') {
        openPinModal(successCallback, failCallback);
        return;
      }

      // 3. Callback-based startPay (matches Cgi-Quipux and MENA apps)
      if (method === 'startPay') {
        openPaymentModal(params.rawRequest, successCallback, failCallback);
        return;
      }

      // Default fallback
      setTimeout(() => {
        successCallback({ errMsg: `${method}:ok` });
      }, 100);
    },

    // B. Native Promise-based APIs
    native(command, params) {
      console.log(`[MOCK JSSDK] native called: "${command}"`, params);
      
      return new Promise((resolve, reject) => {
        // 1. Promise-based startPay (matches Promotion-Center app)
        if (command === 'startPay') {
          openPaymentModal(
            params.rawRequest,
            (res) => resolve(res),
            (err) => reject(err)
          );
          return;
        }

        resolve({ errMsg: `${command}:ok`, resultCode: '1' });
      });
    },

    // C. User profiles
    getAuthCode(options) {
      console.log('[MOCK JSSDK] getAuthCode called');
      setTimeout(() => {
        options.success?.({ authCode: 'mock_auth_code_sso_' + Math.floor(Math.random() * 100000) });
      }, 200);
    },

    getOpenUserInfo(options) {
      console.log('[MOCK JSSDK] getOpenUserInfo called');
      setTimeout(() => {
        options.success?.({
          userInfo: {
            nickName: "Utilisateur Local",
            avatarUrl: "",
            country: "Côte d'Ivoire"
          }
        });
      }, 200);
    },

    getsmallappinfo(options) {
      setTimeout(() => {
        options.success?.({
          appId: "1783760400927",
          name: "Moov Money Developer App",
          appIcon: ""
        });
      }, 100);
    },

    getLaunchOptionsSync() {
      return {
        serviceConfig: [
          { configName: "environment", configValue: "development" },
          { configName: "merchantName", configValue: "Moov Local Sandbox" }
        ]
      };
    },

    // D. Native SDK Network Routing (Intercepts Fabric Gateway calls)
    request(options) {
      const url = options.url || '';
      console.log(`[MOCK JSSDK] request (WebView routing): ${url}`, options.data);

      const successCb = options.success || (() => {});

      // 1. Intercept Fabric Gateway Token Negotiation
      if (url.includes('/apiaccess/payment/gateway/payment/v1/token')) {
        setTimeout(() => {
          successCb({
            statusCode: 200,
            data: {
              token: "mock_gateway_token_key_abc123",
              expires_in: 3600
            }
          });
        }, 200);
        return;
      }

      // 2. Intercept SSO Token Exchange (User Info Profile)
      if (url.includes('/apiaccess/payment/gateway/payment/v1/auth/authToken')) {
        // Extract token
        let ssoToken = 'default';
        try {
          const body = typeof options.data === 'string' ? JSON.parse(options.data) : options.data;
          ssoToken = body?.biz_content?.access_token || 'default';
        } catch (e) {}

        const phoneMatch = ssoToken.match(/\d{10,}/);
        const matchedPhone = phoneMatch ? phoneMatch[0] : (localStorage.getItem('cgi_mock_connected_user') || '2250100000676');

        setTimeout(() => {
          successCb({
            statusCode: 200,
            data: {
              result: "SUCCESS",
              biz_content: {
                identifier: matchedPhone,
                identifier_type: "MSISDN",
                open_id: "mock_openid_" + matchedPhone,
                identity_id: "mock_identity_id_" + matchedPhone,
                identity_type: "CUSTOMER",
                wallet_identity_id: "mock_wallet_id_" + matchedPhone,
                nick_name: "Utilisateur Moov"
              }
            }
          });
        }, 400);
        return;
      }

      // 3. Fallback: call normally using standard browser fetch
      fetch(url, {
        method: options.method || 'GET',
        headers: options.header || {},
        body: options.data ? (typeof options.data === 'string' ? options.data : JSON.stringify(options.data)) : null
      })
      .then(res => res.json().then(data => ({ data, status: res.status })))
      .then(({ data, status }) => {
        successCb({ data, statusCode: status });
      })
      .catch(err => {
        options.fail?.(err);
      });
    },

    // E. Storage APIs
    getStorage(options) {
      const data = localStorage.getItem('ma_mock_' + options.key);
      setTimeout(() => {
        options.success?.({
          errMsg: data === null ? 'getStorage:fail' : 'getStorage:ok',
          data: data
        });
      }, 100);
    },

    setStorage(options) {
      localStorage.setItem('ma_mock_' + options.key, options.data);
      setTimeout(() => {
        options.success?.({ errMsg: 'setStorage:ok' });
      }, 100);
    },

    removeStorage(options) {
      localStorage.removeItem('ma_mock_' + options.key);
      setTimeout(() => {
        options.success?.({ errMsg: 'removeStorage:ok' });
      }, 100);
    },

    clearStorage(options) {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('ma_mock_')) {
          localStorage.removeItem(key);
        }
      });
      setTimeout(() => {
        options.success?.({ errMsg: 'clearStorage:ok' });
      }, 100);
    },

    // F. Geolocation & Hardware mock
    getLocation(options) {
      setTimeout(() => {
        options.success?.({
          latitude: 5.3484,
          longitude: -4.0244,
          accuracy: 15,
          locationOrigin: 'location'
        });
      }, 500);
    },

    chooseContact(options) {
      setTimeout(() => {
        options.success?.({
          displayName: "Amadou Koné (Mock Contact)",
          phoneNumber: "2250757889900",
          phoneNumberList: "2250757889900"
        });
      }, 1000);
    },

    getSystemSetting() {
      return {
        bluetoothEnabled: true,
        locationEnabled: true,
        wifiEnabled: true,
        deviceOrientation: 'portrait'
      };
    },

    setClipboardData(options) {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(options.data)
          .then(() => options.success?.({ errMsg: "setClipboardData:ok" }))
          .catch(err => options.fail?.(err));
      } else {
        options.success?.({ errMsg: "setClipboardData:ok" });
      }
    },

    getClipboardData(options) {
      if (navigator.clipboard) {
        navigator.clipboard.readText()
          .then(text => options.success?.({ data: text }))
          .catch(err => options.fail?.(err));
      } else {
        options.success?.({ data: "Mock clipboard value" });
      }
    },

    // G. Nav/Capsule (No-op wrappers)
    miniProgram: {
      navigateTo(obj) { console.log('Mock navigateTo', obj); obj.success?.({ errMsg: 'navigateTo:ok' }); },
      redirectTo(obj) { console.log('Mock redirectTo', obj); obj.success?.({ errMsg: 'redirectTo:ok' }); },
      navigateBack(obj) { console.log('Mock navigateBack', obj); obj.success?.({ errMsg: 'navigateBack:ok' }); },
      switchTab(obj) { console.log('Mock switchTab', obj); obj.success?.({ errMsg: 'switchTab:ok' }); },
      close() { console.log('Mock miniProgram Close'); }
    },
    exitMiniProgram(obj) { obj.success?.({ errMsg: 'exitMiniProgram:ok' }); },
    capsuleStyle(obj) { return Promise.resolve({ errMsg: 'capsuleStyle:ok' }); },
    setCapsuleShow(obj) { obj.success?.({ errMsg: 'setCapsuleShow:ok' }); },
    
    // H. Logger (No-op wrappers)
    reportLog() {},
    reportPerformance() {},
    submitReport(obj) { obj.success?.(); }
  };

  // 3. UI Modal Keypad PIN Builder
  function openPinModal(success, fail) {
    const overlay = document.createElement('div');
    overlay.className = 'mock-ma-overlay';

    let pin = '';
    
    overlay.innerHTML = `
      <div class="mock-ma-box">
        <div class="mock-ma-header orange">MOOV MONEY PIN</div>
        <div class="mock-ma-desc">Veuillez valider l'opération en saisissant votre code PIN de transaction Moov Money.</div>
        <div class="mock-ma-pin-dots">
          <div class="mock-ma-pin-dot" id="dot-0"></div>
          <div class="mock-ma-pin-dot" id="dot-1"></div>
          <div class="mock-ma-pin-dot" id="dot-2"></div>
          <div class="mock-ma-pin-dot" id="dot-3"></div>
        </div>
        <div class="mock-ma-keypad">
          <button class="mock-ma-key num" value="1">1</button>
          <button class="mock-ma-key num" value="2">2</button>
          <button class="mock-ma-key num" value="3">3</button>
          <button class="mock-ma-key num" value="4">4</button>
          <button class="mock-ma-key num" value="5">5</button>
          <button class="mock-ma-key num" value="6">6</button>
          <button class="mock-ma-key num" value="7">7</button>
          <button class="mock-ma-key num" value="8">8</button>
          <button class="mock-ma-key num" value="9">9</button>
          <button class="mock-ma-key special" id="pin-clear">Effacer</button>
          <button class="mock-ma-key num" value="0">0</button>
          <button class="mock-ma-key special" id="pin-cancel" style="color: #ef4444;">Annuler</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const dots = [
      overlay.querySelector('#dot-0'),
      overlay.querySelector('#dot-1'),
      overlay.querySelector('#dot-2'),
      overlay.querySelector('#dot-3')
    ];

    const updateDots = () => {
      dots.forEach((dot, index) => {
        if (index < pin.length) {
          dot.classList.add('filled');
        } else {
          dot.classList.remove('filled');
        }
      });
    };

    // Number keys click handlers
    overlay.querySelectorAll('.mock-ma-key.num').forEach(btn => {
      btn.addEventListener('click', () => {
        if (pin.length < 4) {
          pin += btn.value;
          updateDots();
          if (pin.length === 4) {
            // Automatically validate PIN after 400ms delay
            setTimeout(() => {
              document.body.removeChild(overlay);
              success({ xm_string_callback_key: 'mock_pin_validated_token_456' });
            }, 400);
          }
        }
      });
    });

    // Clear click
    overlay.querySelector('#pin-clear').addEventListener('click', () => {
      pin = '';
      updateDots();
    });

    // Cancel click
    overlay.querySelector('#pin-cancel').addEventListener('click', () => {
      document.body.removeChild(overlay);
      fail(new Error('PIN validation cancelled by user'));
    });
  }

  // 4. UI Modal Payment Screen Builder
  function openPaymentModal(rawRequest, success, fail) {
    // Parse rawRequest parameters
    const params = {};
    rawRequest.split('&').forEach(pair => {
      const parts = pair.split('=');
      params[parts[0]] = decodeURIComponent(parts[1] || '');
    });

    const amount = 'Surfacturé'; // fallback
    const prepayId = params.prepay_id || 'ID inconnu';
    const appid = params.appid || '1513446244454400';
    
    // Simulate lookup or parse prepayId to display price
    const orderMatch = prepayId.match(/(\d+)/);
    const resolvedAmount = orderMatch ? orderMatch[0] : '1 500';

    const overlay = document.createElement('div');
    overlay.className = 'mock-ma-overlay';
    overlay.innerHTML = `
      <div class="mock-ma-box">
        <div class="mock-ma-header">PAIEMENT MOOV MONEY</div>
        <div class="mock-ma-desc">Voulez-vous autoriser le débit sur votre compte Moov Money ?</div>
        
        <div class="mock-ma-payment-detail">
          <div class="mock-ma-payment-row">
            <span class="mock-ma-payment-lbl">Marchand ID :</span>
            <span class="mock-ma-payment-val">${params.merch_code || 'Moov Money Agent'}</span>
          </div>
          <div class="mock-ma-payment-row">
            <span class="mock-ma-payment-lbl">App ID :</span>
            <span class="mock-ma-payment-val">${appid}</span>
          </div>
          <div class="mock-ma-payment-row">
            <span class="mock-ma-payment-lbl">Prepay ID :</span>
            <span class="mock-ma-payment-val" style="font-size: 11px; max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${prepayId}</span>
          </div>
        </div>
        
        <div class="mock-ma-desc" style="margin-bottom: 5px;">Montant facturé :</div>
        <div class="mock-ma-payment-amount">${resolvedAmount} FCFA</div>
        
        <div class="mock-ma-btn-group">
          <button class="mock-ma-btn cancel" id="pay-cancel">Annuler</button>
          <button class="mock-ma-btn pay" id="pay-confirm">Confirmer</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    overlay.querySelector('#pay-confirm').addEventListener('click', () => {
      document.body.removeChild(overlay);
      success({ resultCode: '1', errMsg: 'startPay:ok' });
    });

    overlay.querySelector('#pay-cancel').addEventListener('click', () => {
      document.body.removeChild(overlay);
      success({ resultCode: '0', errMsg: 'startPay:cancel' }); // Super App startPay resolves resultCode "0" when cancelled
    });
  }

  // 5. Injected mock to window namespace
  window.ma = maMock;

  // 6. Intercept standard fetch calls for Fabric Gateway (used by FabricGatewayClient in gateway.js)
  const originalFetch = window.fetch;
  window.fetch = function (url, init) {
    const urlString = String(url);

    // Intercept Fabric Token endpoint
    if (urlString.includes('/apiaccess/payment/gateway/payment/v1/token')) {
      console.log('%c[MOCK JSSDK] Intercepted fetch to Gateway Token', 'color: #0072CE; font-weight: bold;');
      return Promise.resolve(new Response(JSON.stringify({
        token: "mock_gateway_token_key_abc123",
        expires_in: 3600
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }));
    }

    // Intercept SSO Profile Exchange endpoint
    if (urlString.includes('/apiaccess/payment/gateway/payment/v1/auth/authToken')) {
      console.log('%c[MOCK JSSDK] Intercepted fetch to Gateway User Info', 'color: #0072CE; font-weight: bold;');
      
      let ssoToken = 'default';
      try {
        if (init && init.body) {
          const body = JSON.parse(init.body);
          ssoToken = body?.biz_content?.access_token || 'default';
        }
      } catch (e) {}

      const phoneMatch = ssoToken.match(/\d{10,}/);
      const matchedPhone = phoneMatch ? phoneMatch[0] : (localStorage.getItem('cgi_mock_connected_user') || '2250100000676');

      return Promise.resolve(new Response(JSON.stringify({
        result: "SUCCESS",
        biz_content: {
          identifier: matchedPhone,
          identifier_type: "MSISDN",
          open_id: "mock_openid_" + matchedPhone,
          identity_id: "mock_identity_id_" + matchedPhone,
          identity_type: "CUSTOMER",
          wallet_identity_id: "mock_wallet_id_" + matchedPhone,
          nick_name: "Utilisateur Moov"
        }
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }));
    }

    return originalFetch.apply(this, arguments);
  };
})();
