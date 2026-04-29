import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import VoucherForm from './VoucherForm';
import Toast from './Toast';
import './Vouchers.css';

const Vouchers = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [vouchers, setVouchers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState(null);
  const [toast, setToast] = useState(null);
  
  // Filter states
  const [filters, setFilters] = useState({
    fromDate: '',
    toDate: '',
    voucherType: 'ALL',
    mode: 'ALL',
    accountHead: 'ALL',
    partyName: 'ALL',
    fromVocNo: '',
    toVocNo: '',
    searchText: ''
  });

  // Load vouchers from localStorage on mount
  useEffect(() => {
    const storedVouchers = localStorage.getItem('vouchers');
    if (storedVouchers) {
      setVouchers(JSON.parse(storedVouchers));
    } else {
      // Add some sample data
      const sampleVouchers = [
        { 
          id: 1, 
          voucherNumber: 'V001', 
          date: '2026-04-15',
          voucherType: 'Payment',
          group: 'CASH',
          remarks: 'Office supplies purchase',
          accountHead: 'Cash Account',
          closingBal: '0.00',
          rows: [
            { id: 1, accountHead: 'Office Supplies', narration: 'Stationery items', billNo: 'B001', amount: '1000', mode: 'Cash', referenceNo: '', voucherType: 'Credit', tds: 'No' }
          ],
          totalDebit: 0,
          totalCredit: 1000
        },
        { 
          id: 2, 
          voucherNumber: 'V002', 
          date: '2026-04-20',
          voucherType: 'Receipt',
          group: 'BANK',
          remarks: 'Equipment sale',
          accountHead: 'Bank Account - HDFC',
          closingBal: '0.00',
          rows: [
            { id: 2, accountHead: 'Sales Account', narration: 'Equipment sold', billNo: 'B002', amount: '2500', mode: 'NEFT', referenceNo: 'REF123', voucherType: 'Debit', tds: 'No' }
          ],
          totalDebit: 2500,
          totalCredit: 0
        },
      ];
      setVouchers(sampleVouchers);
      localStorage.setItem('vouchers', JSON.stringify(sampleVouchers));
    }
  }, []);

  // Save vouchers to localStorage whenever they change
  useEffect(() => {
    if (vouchers.length > 0) {
      localStorage.setItem('vouchers', JSON.stringify(vouchers));
    }
  }, [vouchers]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleOpenModal = (voucher = null) => {
    // Only admin can edit existing vouchers
    if (voucher && user?.role !== 'admin') {
      setToast({ message: 'Only admin users can edit vouchers!', type: 'error' });
      return;
    }
    setEditingVoucher(voucher);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingVoucher(null);
  };

  const handleSubmit = (voucherData) => {
    if (editingVoucher) {
      // Update existing voucher
      setVouchers(prev => prev.map(v => 
        v.id === editingVoucher.id ? { ...voucherData, id: v.id } : v
      ));
      setToast({ message: 'Voucher updated successfully!', type: 'success' });
    } else {
      // Create new voucher
      setVouchers(prev => [...prev, voucherData]);
      setToast({ message: 'Voucher created successfully!', type: 'success' });
    }
    
    handleCloseModal();
  };

  const handleDelete = (id) => {
    // Only admin can delete vouchers
    if (user?.role !== 'admin') {
      setToast({ message: 'Only admin users can delete vouchers!', type: 'error' });
      return;
    }

    if (window.confirm('Are you sure you want to delete this voucher?')) {
      setVouchers(prev => prev.filter(v => v.id !== id));
      setToast({ message: 'Voucher deleted successfully!', type: 'success' });
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleSearch = () => {
    // Filter logic is handled in getFilteredVouchers
  };

  const getFilteredVouchers = () => {
    return vouchers.filter(voucher => {
      // Date range filter
      if (filters.fromDate && voucher.date < filters.fromDate) return false;
      if (filters.toDate && voucher.date > filters.toDate) return false;
      
      // Voucher type filter
      if (filters.voucherType !== 'ALL' && voucher.voucherType !== filters.voucherType) return false;
      
      // Mode filter - check in rows array
      if (filters.mode !== 'ALL') {
        const hasMode = voucher.rows?.some(row => row.mode === filters.mode);
        if (!hasMode) return false;
      }
      
      // Account head filter
      if (filters.accountHead !== 'ALL' && voucher.accountHead !== filters.accountHead) return false;
      
      // Voucher number range filter
      if (filters.fromVocNo && voucher.voucherNumber < filters.fromVocNo) return false;
      if (filters.toVocNo && voucher.voucherNumber > filters.toVocNo) return false;
      
      // Text search in voucher number, remarks, and narration
      if (filters.searchText) {
        const searchLower = filters.searchText.toLowerCase();
        const matchesVoucherNo = voucher.voucherNumber.toLowerCase().includes(searchLower);
        const matchesRemarks = voucher.remarks?.toLowerCase().includes(searchLower);
        const matchesNarration = voucher.rows?.some(row => 
          row.narration?.toLowerCase().includes(searchLower)
        );
        if (!matchesVoucherNo && !matchesRemarks && !matchesNarration) return false;
      }
      
      return true;
    });
  };

  const filteredVouchers = getFilteredVouchers();
  const isAdmin = user?.role === 'admin';

  return (
    <div className="vouchers-container">
      <div className="vouchers-header">
        <div className="header-content">
          <h1>Voucher Management</h1>
          <div className="header-right">
            <span className="user-badge">👤 {user?.username} ({user?.role})</span>
            <button className="logout-button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="vouchers-content">
        <div className="filters-section">
          <div className="filters-row-1">
            <div className="filter-field">
              <label>From Date</label>
              <input
                type="date"
                name="fromDate"
                value={filters.fromDate}
                onChange={handleFilterChange}
              />
            </div>
            <div className="filter-field">
              <label>To Date</label>
              <input
                type="date"
                name="toDate"
                value={filters.toDate}
                onChange={handleFilterChange}
              />
            </div>
            <div className="filter-field">
              <label>Voucher Type</label>
              <select name="voucherType" value={filters.voucherType} onChange={handleFilterChange}>
                <option value="ALL">ALL</option>
                <option value="Payment">Payment</option>
                <option value="Receipt">Receipt</option>
              </select>
            </div>
            <div className="filter-field">
              <label>Mode</label>
              <select name="mode" value={filters.mode} onChange={handleFilterChange}>
                <option value="ALL">ALL</option>
                <option value="Cash">Cash</option>
                <option value="Cheque">Cheque</option>
                <option value="NEFT">NEFT</option>
                <option value="RTGS">RTGS</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
              </select>
            </div>
            <div className="filter-field">
              <label>Account Head</label>
              <select name="accountHead" value={filters.accountHead} onChange={handleFilterChange}>
                <option value="ALL">ALL</option>
                <option value="Cash Account">Cash Account</option>
                <option value="Bank Account - HDFC">Bank Account - HDFC</option>
                <option value="Bank Account - SBI">Bank Account - SBI</option>
                <option value="Sales Account">Sales Account</option>
                <option value="Purchase Account">Purchase Account</option>
              </select>
            </div>
            <div className="filter-actions">
              <button onClick={() => handleOpenModal()} className="add-voucher-btn" title="Add New Voucher">
                +
              </button>
              <button className="export-btn" title="Export">📊</button>
              <button className="print-btn" title="Print">🖨️</button>
            </div>
          </div>
          
          <div className="filters-row-2">
            <div className="filter-field">
              <label>Party Name</label>
              <select name="partyName" value={filters.partyName} onChange={handleFilterChange}>
                <option value="ALL">ALL</option>
              </select>
            </div>
            <div className="filter-field">
              <label>Break</label>
              <select>
                <option value="">Month Wise Total</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
            <div className="filter-field">
              <label>From Voc No</label>
              <input
                type="text"
                name="fromVocNo"
                value={filters.fromVocNo}
                onChange={handleFilterChange}
                placeholder="e.g. V0001"
              />
            </div>
            <div className="filter-field">
              <label>To Voc No</label>
              <input
                type="text"
                name="toVocNo"
                value={filters.toVocNo}
                onChange={handleFilterChange}
                placeholder="e.g. V0050"
              />
            </div>
            <div className="filter-field search-field">
              <input
                type="text"
                name="searchText"
                value={filters.searchText}
                onChange={handleFilterChange}
                placeholder="Search..."
              />
              <button className="search-btn" onClick={handleSearch}>Search</button>
            </div>
          </div>
        </div>

        <div className="table-title">
          <h3>VOUCHER LIST</h3>
        </div>

        {filteredVouchers.length === 0 ? (
          <div className="table-container">
            <table className="vouchers-table">
              <thead>
                <tr>
                  <th>VOC DATE</th>
                  <th>VOC NO</th>
                  <th>MODE</th>
                  <th>TYPE</th>
                  <th>ACCOUNT HEAD</th>
                  <th>NARRATION</th>
                  <th>DEBIT</th>
                  <th>CREDIT</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan="9" className="no-data">Data Not Found</td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-container">
            <table className="vouchers-table">
              <thead>
                <tr>
                  <th>VOC DATE</th>
                  <th>VOC NO</th>
                  <th>MODE</th>
                  <th>TYPE</th>
                  <th>ACCOUNT HEAD</th>
                  <th>NARRATION</th>
                  <th>DEBIT</th>
                  <th>CREDIT</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filteredVouchers.map((voucher) => (
                  <tr key={voucher.id}>
                    <td>{new Date(voucher.date).toLocaleDateString('en-GB')}</td>
                    <td>{voucher.voucherNumber}</td>
                    <td>{voucher.rows?.[0]?.mode || '-'}</td>
                    <td>{voucher.voucherType}</td>
                    <td>{voucher.accountHead || '-'}</td>
                    <td>{voucher.remarks || voucher.rows?.[0]?.narration || '-'}</td>
                    <td className="amount-cell">₹{voucher.totalDebit?.toFixed(2) || '0.00'}</td>
                    <td className="amount-cell">₹{voucher.totalCredit?.toFixed(2) || '0.00'}</td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="view-button"
                          onClick={() => {
                            const rowDetails = voucher.rows?.map((r, i) => 
                              `${i+1}. ${r.accountHead} - ₹${r.amount} (${r.voucherType})\n   ${r.narration}`
                            ).join('\n') || 'No entries';
                            alert(`Voucher Details\n\nVoucher No: ${voucher.voucherNumber}\nType: ${voucher.voucherType}\nDate: ${voucher.date}\nRemarks: ${voucher.remarks || '-'}\n\nTotal DR: ₹${voucher.totalDebit?.toFixed(2)}\nTotal CR: ₹${voucher.totalCredit?.toFixed(2)}\n\nEntries:\n${rowDetails}`);
                          }}
                          title="View Details"
                        >
                          👁️
                        </button>
                        {isAdmin ? (
                          <>
                            <button 
                              className="edit-button"
                              onClick={() => handleOpenModal(voucher)}
                              title="Edit"
                            >
                              ✏️
                            </button>
                            <button 
                              className="delete-button"
                              onClick={() => handleDelete(voucher.id)}
                              title="Delete"
                            >
                              🗑️
                            </button>
                          </>
                        ) : (
                          <>
                            <button 
                              className="edit-button disabled"
                              disabled
                              title="Edit is restricted to admin users"
                            >
                              ✏️
                            </button>
                            <button 
                              className="delete-button disabled"
                              disabled
                              title="Delete is restricted to admin users"
                            >
                              🗑️
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <VoucherForm 
            voucher={editingVoucher}
            onSubmit={handleSubmit}
            onCancel={handleCloseModal}
          />
        </div>
      )}

      {toast && (
        <Toast 
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default Vouchers;
