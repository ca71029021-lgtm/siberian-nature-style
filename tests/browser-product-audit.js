'use strict';

window.auditProductPrefill = async function auditProductPrefill(origin) {
  const ids = [
    'S001', 'S002', 'S003', 'S004', 'S005', 'S006', 'S007',
    'SN008', 'SN009', 'SN010', 'SN011', 'SN012', 'SN013', 'SN014',
    'SN015', 'SN016', 'SN017', 'SN018', 'SN019', 'SN020', 'SN021',
    'SN022', 'SN023', 'SN024', 'SN025', 'SN026', 'SNS027', 'SNS028',
    'SNS029', 'SNS030', 'SNS031', 'SNS032', 'SNS033'
  ];
  const config = window.SNS_YANDEX_FORM;
  const results = [];

  for (const id of ids) {
    const loader = document.createElement('iframe');
    loader.hidden = true;
    loader.src = new URL(`inquiry.html?product=${encodeURIComponent(id)}`, origin).toString();
    document.body.appendChild(loader);

    try {
      const frame = await new Promise((resolve, reject) => {
        const started = Date.now();
        const timer = setInterval(() => {
          const candidate = loader.contentDocument &&
            loader.contentDocument.getElementById('yandex-form-frame');
          if (candidate) {
            clearInterval(timer);
            resolve(candidate);
          } else if (Date.now() - started > 10000) {
            clearInterval(timer);
            reject(new Error(`Тайм-аут ${id}`));
          }
        }, 100);
      });
      const url = new URL(frame.src);
      results.push({
        id,
        ok: url.searchParams.get(config.productKey) === id,
        actual: url.searchParams.get(config.productKey)
      });
    } catch (error) {
      results.push({ id, ok: false, actual: error.message });
    } finally {
      loader.remove();
    }
  }
  return results;
};
