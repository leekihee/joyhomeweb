import React, { useState } from 'react';

const PaymentModal = ({ selectedPayment, t, onClose, onPay }) => {
    const [discountType, setDiscountType] = useState('none');
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [customAmount, setCustomAmount] = useState(null);

    // 할인율 계산 함수
    const getDiscountRate = (type) => {
        if (type === 'sibling') return 0.10; // 형제 할인 10%
        if (type === 'merit') return 0.20;   // 장학 할인 20%
        return 0;
    };

    const discountRate = getDiscountRate(discountType);
    const originalAmount = selectedPayment.amount;
    const discountAmount = Math.round(originalAmount * discountRate);
    const finalAmount = originalAmount - discountAmount;

    return (
        <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 p-6 animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-slate-800 mb-6 border-b border-slate-100 pb-4">{t.modalPayTitle}</h3>

            <div className="space-y-5 mb-8">
                <div className="flex justify-between text-sm p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-slate-500 font-medium">{t.labelFee}</span>
                    <span className="font-bold text-slate-800 text-lg">{originalAmount.toLocaleString()} {t.unitCurrency}</span>
                </div>

                {/* 할인 선택 필드 */}
                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-2">{t.labelDiscount}</label>
                    <select
                        className="w-full p-3 rounded-xl border border-slate-300 outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 text-slate-700 font-medium transition-all"
                        value={discountType}
                        onChange={e => setDiscountType(e.target.value)}
                    >
                        <option value="none">{t.discountNone}</option>
                        <option value="sibling">{t.discountSibling}</option>
                        <option value="merit">{t.discountMerit}</option>
                    </select>
                    <p className={`text-xs mt-2 font-bold ${discountRate > 0 ? 'text-pink-500' : 'text-slate-400'}`}>
                        {discountRate > 0 ? `${t.labelDiscountAmount}: -${discountAmount.toLocaleString()} ${t.unitCurrency}` : t.msgNoDiscount}
                    </p>
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-2">{t.labelPaymentMethod}</label>
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            onClick={() => setPaymentMethod('cash')}
                            className={`py-2.5 border rounded-xl text-sm font-bold transition-all ${paymentMethod === 'cash' ? 'border-pink-300 bg-pink-50 text-pink-600' : 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300'}`}
                        >{t.methodCash}</button>
                        <button
                            onClick={() => setPaymentMethod('transfer')}
                            className={`py-2.5 border rounded-xl text-sm font-bold transition-all ${paymentMethod === 'transfer' ? 'border-pink-300 bg-pink-50 text-pink-600' : 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300'}`}
                        >{t.methodTransfer}</button>
                    </div>
                </div>

                <div className="pt-4 border-t border-slate-200">
                    <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-slate-700">{t.labelFinalAmount}</span>
                    </div>
                    <input
                        type="number"
                        value={customAmount !== null ? customAmount : finalAmount}
                        onChange={(e) => setCustomAmount(Number(e.target.value))}
                        className="w-full text-3xl font-extrabold text-pink-500 bg-slate-50 border border-slate-200 rounded-xl p-3 text-right focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                    />
                </div>
            </div>

            <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 py-3 text-slate-500 font-bold hover:bg-slate-100 rounded-xl transition-colors">{t.btnCancel}</button>
                {/* 결제 시 최종 데이터 객체를 onPay 함수로 전달 */}
                <button
                    onClick={() => onPay({
                        ...selectedPayment,
                        status: 'paid',
                        amount: customAmount !== null ? customAmount : finalAmount,
                        method: paymentMethod,
                        discount: discountType,
                        paidDate: new Date().toISOString().slice(0, 10)
                    })}
                    className="flex-1 py-3 bg-pink-500 text-white font-bold rounded-xl hover:bg-pink-600 shadow-lg shadow-pink-200 transition-all">
                    {t.btnPay}
                </button>
            </div>
        </div>
    );
};

export default PaymentModal;
