document.addEventListener('DOMContentLoaded', () => {
    const addAccountForm = document.getElementById('add-account-form');
    const accountsList = document.getElementById('accounts-list');
    const filterButtons = document.querySelectorAll('.filter-buttons button');
    const totalModalEl = document.getElementById('total-modal');
    const totalPenjualanEl = document.getElementById('total-penjualan');
    const totalProfitEl = document.getElementById('total-profit');
    const soldHistoryList = document.getElementById('sold-history-list');
    const exportButton = document.getElementById('export-data');
    const importInput = document.getElementById('import-data');

    let accounts = [];

    const saveAccounts = () => {
        localStorage.setItem('accounts', JSON.stringify(accounts));
    };

    const loadAccounts = () => {
        const storedAccounts = localStorage.getItem('accounts');
        if (storedAccounts) {
            accounts = JSON.parse(storedAccounts);
        }
        renderAccounts();
        updateDashboard();
        renderSoldHistory();
    };

    const renderAccounts = (filter = 'all') => {
        accountsList.innerHTML = '';
        const filteredAccounts = accounts.filter(account => {
            if (filter === 'ready') return account.status === 'Ready';
            if (filter === 'sold') return account.status === 'Sold';
            return true;
        });

        filteredAccounts.forEach(account => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <strong>${account.name}</strong><br>
                    <small>${account.description}</small><br>
                    <small>Modal: Rp ${account.cost.toLocaleString()}</small><br>
                    <small>Jual: Rp ${account.price.toLocaleString()}</small>
                    ${account.photo ? `<br><img src="${account.photo}" alt="Foto Akun" style="max-width: 100px; margin-top: 5px;">` : ''}
                </td>
                <td class="${account.status.toLowerCase()}">${account.status}</td>
                <td>
                    ${account.status === 'Ready' ? `<button class="sold-action-button" data-id="${account.id}">Jual</button>` : ''}
                </td>
            `;
            accountsList.appendChild(row);
        });
    };

    const renderSoldHistory = () => {
        soldHistoryList.innerHTML = '';
        const soldAccounts = accounts.filter(acc => acc.status === 'Sold');
        soldAccounts.forEach(acc => {
            const li = document.createElement('li');
            li.innerHTML = `
                <strong>${acc.name}</strong> - Terjual seharga Rp ${acc.price.toLocaleString()}
                (Profit: Rp ${(acc.price - acc.cost).toLocaleString()})
            `;
            soldHistoryList.appendChild(li);
        });
    };

    const updateDashboard = () => {
        const totalModal = accounts.reduce((sum, acc) => sum + acc.cost, 0);
        const totalPenjualan = accounts.filter(acc => acc.status === 'Sold').reduce((sum, acc) => sum + acc.price, 0);
        const totalProfit = accounts.filter(acc => acc.status === 'Sold').reduce((sum, acc) => sum + (acc.price - acc.cost), 0);

        totalModalEl.textContent = `Rp ${totalModal.toLocaleString()}`;
        totalPenjualanEl.textContent = `Rp ${totalPenjualan.toLocaleString()}`;
        totalProfitEl.textContent = `Rp ${totalProfit.toLocaleString()}`;
    };

    addAccountForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('account-name').value;
        const description = document.getElementById('account-description').value;
        const cost = parseInt(document.getElementById('account-cost').value);
        const price = parseInt(document.getElementById('account-price').value);
        const photoFile = document.getElementById('account-photo').files[0];

        const newAccount = {
            id: Date.now(),
            name,
            description,
            cost,
            price,
            status: 'Ready',
            photo: null
        };

        if (photoFile) {
            const reader = new FileReader();
            reader.onload = (event) => {
                newAccount.photo = event.target.result;
                accounts.unshift(newAccount);
                saveAccounts();
                renderAccounts();
                updateDashboard();
                addAccountForm.reset();
            };
            reader.readAsDataURL(photoFile);
        } else {
            accounts.unshift(newAccount);
            saveAccounts();
            renderAccounts();
            updateDashboard();
            addAccountForm.reset();
        }
    });

    accountsList.addEventListener('click', (e) => {
        if (e.target.classList.contains('sold-action-button')) {
            const id = parseInt(e.target.dataset.id);
            const accountIndex = accounts.findIndex(acc => acc.id === id);
            if (accountIndex !== -1) {
                accounts[accountIndex].status = 'Sold';
                saveAccounts();
                renderAccounts();
                updateDashboard();
                renderSoldHistory();
            }
        }
    });

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            const filter = button.id.replace('filter-', '');
            renderAccounts(filter);
        });
    });

    exportButton.addEventListener('click', () => {
        const dataStr = JSON.stringify(accounts, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'data_akun_ml.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    importInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const importedData = JSON.parse(event.target.result);
                if (Array.isArray(importedData)) {
                    accounts = importedData;
                    saveAccounts();
                    loadAccounts();
                    alert('Data berhasil diimpor!');
                } else {
                    alert('Format file tidak valid.');
                }
            } catch (error) {
                alert('Gagal mengimpor data. Pastikan file berformat JSON yang benar.');
            }
        };
        reader.readAsText(file);
    });

    loadAccounts();
});
