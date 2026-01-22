import { useEffect, useState } from "react";
import { Edit } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const Invoice = () => {
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemQuantity, setItemQuantity] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [invoiceData, setInvoiceData] = useState([]);
  const [editIndex, setEditIndex] = useState(null);

  const handleAddInvoiceData = (e) => {
    e.preventDefault();

    const qty = Number(itemQuantity);
    const prc = Number(itemPrice);

    if (!itemName || qty <= 0 || prc <= 0) return;

    const total = qty * prc;

    const newItem = {
      itemName,
      qty,
      prc,
      total,
    };

    let updatedData;

    if (editIndex !== null) {
      updatedData = invoiceData.map((item, index) =>
        index === editIndex ? newItem : item,
      );
      setEditIndex(null);
    } else {
      updatedData = [...invoiceData, newItem];
    }

    setInvoiceData(updatedData);

    setItemName("");
    setItemQuantity("");
    setItemPrice("");
  };

  const handleRemoveInvoiceData = (index) => {
    const updatedInvoiceData = invoiceData.filter((_, i) => i !== index);

    setInvoiceData(updatedInvoiceData);
  };

  const handleEditInvoiceData = (data, index) => {
    setItemName(data.itemName);
    setItemQuantity(data.qty);
    setItemPrice(data.prc);
    setEditIndex(index);
  };
  useEffect(() => {
    const savedInvoice = localStorage.getItem("invoiceData");

    if (!savedInvoice) return;
    try {
      const parsed = JSON.parse(savedInvoice);
      setInvoiceNumber(parsed.invoiceNumber || "");
      setCustomerName(parsed.customerName || "");
      setInvoiceData(parsed.items || []);
    } catch (error) {
      console.error("Invalid invoice data in localStorage");
    }
  }, []);

  useEffect(() => {
    const invoiceToSave = {
      invoiceNumber,
      customerName,
      items: invoiceData,
    };

    localStorage.setItem("invoiceData", JSON.stringify(invoiceToSave));
  }, [invoiceNumber, customerName, invoiceData]);

  const handleClearAll = () => {
    localStorage.removeItem("invoiceData");
    setInvoiceNumber("");
    setCustomerName("");
    setInvoiceData([]);
    setItemName("");
    setItemQuantity("");
    setItemPrice("");
    setEditIndex(null);
  };

  const grandTotal = invoiceData.reduce((sum, item) => sum + item.total, 0);

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const formatAmount = (amount) => {
      return "Rs. " + Number(amount).toLocaleString("en-IN");
    };
    doc.setFontSize(18);
    doc.text("INVOICE", 14, 15);

    doc.setFontSize(12);
    doc.text("Next Generation", 14, 25);

    doc.setFontSize(10);
    doc.text(`Invoice No: ${invoiceNumber}`, 14, 35);
    doc.text(`Customer Name: ${customerName}`, 14, 42);

    autoTable(doc, {
      startY: 50,
      head: [["Item Name", "Quantity", "Price", "Total"]],
      body: invoiceData.map((item) => [
        item.itemName,
        item.qty,
        formatAmount(item.prc),
        formatAmount(item.total),
      ]),
      theme: "grid",
      styles: {
        fontSize: 10,
        halign: "right",
      },
      headStyles: {
        fillColor: [79, 70, 229],
        halign: "center",
      },
      columnStyles: {
        0: { halign: "left" }, // Item name
        1: { halign: "center" }, // Qty
      },
    });

    const finalY = doc.lastAutoTable.finalY;
    doc.setFontSize(12);
    doc.text(
      `Grand Total: ${formatAmount(grandTotal)}`,
      14,
      doc.lastAutoTable.finalY + 10,
    );

    doc.save(`Invoice_${invoiceNumber || "001"}.pdf`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 md:p-8">
      <div className="text-right">
        {" "}
        <button
          onClick={() => {
            localStorage.removeItem("isAuth");
            window.location.href = "/login";
          }}
          className="bg-red-600 cursor-pointer text-white px-4 py-2 rounded text-right"
        >
          Logout
        </button>
      </div>
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header with Gradient */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                Invoice Generator
              </h1>
              <p className="text-indigo-100 text-sm">
                Create professional invoices instantly
              </p>
            </div>
            <div className="bg-white/20 backdrop-blur-sm px-6 py-3 rounded-lg">
              <span className="text-xl font-semibold">Next Generation</span>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8">
          {/* Invoice Info with Icons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <svg
                  className="w-4 h-4 text-indigo-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                Invoice Number
              </label>
              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none"
                placeholder="INV-001"
              />
            </div>

            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <svg
                  className="w-4 h-4 text-indigo-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                Customer Name
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none"
                placeholder="Customer Name"
              />
            </div>
          </div>

          {/* Items Detail with Better Design */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <svg
                className="w-5 h-5 text-indigo-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              Add Items
            </h2>

            <form onSubmit={handleAddInvoiceData}>
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-dashed border-gray-300 rounded-2xl p-6 hover:border-indigo-400 transition-all">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Item Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={itemName}
                      onChange={(e) => setItemName(e.target.value)}
                      className="w-full border-2 border-gray-200 rounded-lg px-3 py-2.5 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none bg-white"
                      placeholder="Enter item name"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Quantity
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={itemQuantity}
                      onChange={(e) => setItemQuantity(e.target.value)}
                      className="w-full border-2 border-gray-200 rounded-lg px-3 py-2.5 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none bg-white"
                      placeholder="0"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={itemPrice}
                      onChange={(e) => setItemPrice(e.target.value)}
                      className="w-full border-2 border-gray-200 rounded-lg px-3 py-2.5 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none bg-white"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4 border-t border-gray-300">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-600">
                      Item Total:
                    </span>
                    <span className="text-2xl font-bold text-indigo-600">
                      ₹{Number(itemPrice) * Number(itemQuantity)}
                    </span>
                  </div>
                  <div className="flex gap-3 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setItemName("");
                        setItemQuantity("");
                        setItemPrice("");
                        setEditIndex(null);
                      }}
                      className="flex-1 sm:flex-none cursor-pointer bg-red-500 hover:bg-red-600 text-white px-6 py-2.5 rounded-lg font-medium transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                      Clear
                    </button>
                    <button
                      type="submit"
                      className="flex-1 sm:flex-none cursor-pointer bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 py-2.5 rounded-lg font-medium transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                      {editIndex !== null ? "Update Item" : "Add Item"}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Added Items List */}
          {invoiceData.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Invoice Items
              </h2>
              <div className="space-y-3">
                {invoiceData.map((data, index) => (
                  <div
                    key={index}
                    className="bg-white border-2 border-gray-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-md transition-all"
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div className="bg-blue-500 text-white py-0.5 rounded-full px-2.5">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-800 text-lg">
                          {data.itemName}
                        </h3>
                        <div className="flex gap-4 mt-2 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <span className="font-semibold">Qty:</span>{" "}
                            {data.qty}
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="font-semibold">Price/Qty:</span> ₹
                            {data.prc}
                          </span>
                        </div>
                      </div>
                      <div className="bg-indigo-50 px-4 py-2 rounded-lg">
                        <span className="text-sm text-gray-600 block">
                          Total
                        </span>
                        <span className="text-xl font-bold text-indigo-600">
                          ₹{data.total}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveInvoiceData(index)}
                        className=" bg-red-500 hover:bg-red-600 cursor-pointer text-white px-4 py-2.5 rounded-lg font-medium transition-all shadow-md hover:shadow-lg"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleEditInvoiceData(data, index)}
                        className="bg-indigo-50 px-4 py-2 rounded-lg"
                      >
                        <span className="text-md cursor-pointer font-bold text-indigo-600 flex flex-col items-center">
                          <Edit /> Edit
                        </span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Grand Total Section */}
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-2xl p-6 mb-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Grand Total</p>
                <p className="text-xs text-gray-500">All items included</p>
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                  ₹{grandTotal}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row justify-end gap-4">
            <button className="px-8 py-3 border-2 border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all">
              Cancel
            </button>

            <button
              onClick={handleClearAll}
              className="px-8 py-3 bg-red-600 hover:to-red-700 text-white rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Clear All
            </button>

            <button
              onClick={handleDownloadPDF}
              className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Download PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Invoice;
