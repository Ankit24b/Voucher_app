import { useState, useEffect } from 'react';
import './VoucherForm.css';

const VoucherForm = ({ voucher, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    group: voucher?.group || 'CASH',
    voucherNumber: voucher?.voucherNumber || '',
    date: voucher?.date || new Date().toISOString().split('T')[0],
    voucherType: voucher?.voucherType || 'Payment',
    remarks: voucher?.remarks || '',
    accountHead: voucher?.accountHead || '',
    closingBal: voucher?.closingBal || '0.00',
  });

  const [rows, setRows] = useState(voucher?.rows || [
    { 
      id: Date.now(), 
      accountHead: '', 
      narration: 'On Account',
      billNo: '',
      amount: '', 
      mode: 'NA', 
      referenceNo: '',
      voucherType: 'Debit',
      tds: 'No'
    }
  ]);

  const [totals, setTotals] = useState({ debit: 0, credit: 0 });

  // Account options
  const accountOptions = [
    'Cash Account',
    'Bank Account - HDFC',
    'Bank Account - SBI',
    'Sales Account',
    'Purchase Account',
    'Salary Account',
    'Rent Account',
    'Utilities Account',
    'Tax Account',
    'Vendor Account',
    'Customer Account',
  ];

  const groupOptions = ['CASH', 'BANK', 'SALES', 'PURCHASE'];
  const modeOptions = ['NA', 'Cash', 'Cheque', 'NEFT', 'RTGS', 'UPI', 'Card'];

  // Calculate totals based on voucher type
  useEffect(() => {
    let debitTotal = 0;
    let creditTotal = 0;

    rows.forEach(row => {
      const amount = parseFloat(row.amount) || 0;
      if (row.voucherType === 'Debit') {
        debitTotal += amount;
      } else if (row.voucherType === 'Credit') {
        creditTotal += amount;
      }
    });

    setTotals({ debit: debitTotal, credit: creditTotal });
  }, [rows]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRowChange = (id, field, value) => {
    setRows(prev => prev.map(row => 
      row.id === id ? { ...row, [field]: value } : row
    ));
  };

  const handleNarrationFocus = (id) => {
    setRows(prev => prev.map(row => {
      if (row.id === id && row.narration === 'On Account') {
        return { ...row, narration: '' };
      }
      return row;
    }));
  };

  const handleNarrationBlur = (id) => {
    setRows(prev => prev.map(row => {
      if (row.id === id && row.narration.trim() === '') {
        return { ...row, narration: 'On Account' };
      }
      return row;
    }));
  };

  const addRow = () => {
    setRows(prev => [...prev, {
      id: Date.now(),
      accountHead: '',
      narration: 'On Account',
      billNo: '',
      amount: '',
      mode: 'NA',
      referenceNo: '',
      voucherType: 'Debit',
      tds: 'No'
    }]);
  };

  const removeRow = (id) => {
    if (rows.length > 1) {
      setRows(prev => prev.filter(row => row.id !== id));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const hasValidRow = rows.some(row => row.accountHead && row.amount);
    if (!hasValidRow) {
      alert('Please add at least one account entry with amount.');
      return;
    }

    const voucherData = {
      ...formData,
      rows,
      totalDebit: totals.debit,
      totalCredit: totals.credit,
      id: voucher?.id || Date.now()
    };

    onSubmit(voucherData);
  };

  return (
    <div className="voucher-form-wrapper">
      <div className="form-tabs">
        <button type="button" className="tab-btn" onClick={onCancel}>Show All</button>
        <button type="button" className="tab-btn active">
          {voucher ? 'Edit Voucher' : 'Add New Voucher'}
        </button>
        <button type="button" className="tab-btn">Create Account</button>
      </div>

      <div className="form-title">
        <h2>Voucher Entry | {voucher ? 'Edit' : 'Create'}</h2>
        <button type="button" className="save-icon-btn" onClick={handleSubmit}>💾 Save</button>
      </div>

      <form onSubmit={handleSubmit} className="voucher-form-main">
        <div className="form-header-row">
          <div className="form-field">
            <label>Group</label>
            <select name="group" value={formData.group} onChange={handleInputChange}>
              {groupOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>

          <div className="form-field">
            <label>Voucher No</label>
            <input
              type="text"
              name="voucherNumber"
              value={formData.voucherNumber}
              onChange={handleInputChange}
              placeholder="Enter voucher number"
              required
            />
          </div>

          <div className="form-field">
            <label>Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-field">
            <label>Voc Type</label>
            <select 
              name="voucherType" 
              value={formData.voucherType} 
              onChange={handleInputChange}
            >
              <option value="Payment">Payment</option>
              <option value="Receipt">Receipt</option>
            </select>
          </div>

          <div className="form-field">
            <label>Remarks</label>
            <input
              type="text"
              name="remarks"
              value={formData.remarks}
              onChange={handleInputChange}
              placeholder="Enter remarks"
            />
          </div>

          <div className="form-field">
            <label>Account Head</label>
            <select 
              name="accountHead" 
              value={formData.accountHead} 
              onChange={handleInputChange}
            >
              <option value="">Select Account Head</option>
              {accountOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>

          <div className="form-field">
            <label>Closing Bal</label>
            <input
              type="text"
              name="closingBal"
              value={formData.closingBal}
              onChange={handleInputChange}
              readOnly
            />
          </div>
        </div>

        <div className="entries-table-wrapper">
          <table className="entries-table-ref">
            <thead>
              <tr>
                <th>Account Head</th>
                <th>Narration</th>
                <th>Bill No</th>
                <th>Amt</th>
                <th>Mode</th>
                <th>Reference No</th>
                <th>Voc Type</th>
                <th>TDS</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <select
                      value={row.accountHead}
                      onChange={(e) => handleRowChange(row.id, 'accountHead', e.target.value)}
                      required
                    >
                      <option value="">Select Account Head</option>
                      {accountOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </td>
                  <td>
                    <div className="narration-field">
                      <input
                        type="text"
                        value={row.narration}
                        onChange={(e) => handleRowChange(row.id, 'narration', e.target.value)}
                        onFocus={() => handleNarrationFocus(row.id)}
                        onBlur={() => handleNarrationBlur(row.id)}
                      />
                      <button type="button" className="select-btn">Select</button>
                    </div>
                  </td>
                  <td>
                    <input
                      type="text"
                      value={row.billNo}
                      onChange={(e) => handleRowChange(row.id, 'billNo', e.target.value)}
                      placeholder=""
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.amount}
                      onChange={(e) => handleRowChange(row.id, 'amount', e.target.value)}
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      required
                    />
                  </td>
                  <td>
                    <select
                      value={row.mode}
                      onChange={(e) => handleRowChange(row.id, 'mode', e.target.value)}
                    >
                      {modeOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </td>
                  <td>
                    <input
                      type="text"
                      value={row.referenceNo}
                      onChange={(e) => handleRowChange(row.id, 'referenceNo', e.target.value)}
                      placeholder=""
                    />
                  </td>
                  <td>
                    <select
                      value={row.voucherType}
                      onChange={(e) => handleRowChange(row.id, 'voucherType', e.target.value)}
                    >
                      <option value="Debit">Debit</option>
                      <option value="Credit">Credit</option>
                    </select>
                  </td>
                  <td>
                    <select
                      value={row.tds}
                      onChange={(e) => handleRowChange(row.id, 'tds', e.target.value)}
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button 
                        type="button" 
                        onClick={addRow}
                        className="add-btn"
                        title="Add row"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRow(row.id)}
                        className="remove-btn"
                        disabled={rows.length === 1}
                        title="Remove row"
                      >
                        ×
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="form-footer">
          <div className="totals-row">
            <div className="total-field">
              <label>Total DR Amt:</label>
              <input type="text" value={totals.debit.toFixed(2)} readOnly />
            </div>
            <div className="total-field">
              <label>Total CR Amt:</label>
              <input type="text" value={totals.credit.toFixed(2)} readOnly />
            </div>
            <div className="bill-ref-label">
              Bill Ref Module Totals
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default VoucherForm;
