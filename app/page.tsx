"use client";
import { useState } from "react";

const initialForm = {
  company_id: "C-1042",
  contract_months: 3,
  monthly_fee: 15000,
  active_users_ratio: 0.15,
  login_freq_per_week: 1.2,
  feature_usage_score: 0.1,
  support_tickets_90d: 12,
  nps_score: 2,
  payment_delays_count: 3,
};

export default function Home() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: isNaN(Number(value)) ? value : Number(value) }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    const res = await fetch("https://churn-prediction-rgi9.onrender.com/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setResult(data);
    setLoading(false);
  };

  const riskColor = (level: string) => {
    if (level === "High") return "text-red-500";
    if (level === "Medium") return "text-yellow-500";
    return "text-green-500";
  };

  return (
    <main className="min-h-screen bg-gray-950 text-white p-8">
      <h1 className="text-3xl font-bold mb-2">チャーン予測システム</h1>
      <p className="text-gray-400 mb-8">B2B SaaS 顧客離脱リスク分析</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* 入力フォーム */}
        <div className="bg-gray-900 rounded-2xl p-6 space-y-4">
          <h2 className="text-xl font-semibold mb-4">顧客データ入力</h2>
          {Object.entries(form).map(([key, value]) => (
            <div key={key}>
              <label className="block text-gray-400 text-sm mb-1">{key}</label>
              <input
                name={key}
                value={value}
                onChange={handleChange}
                className="w-full bg-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          ))}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 rounded-lg py-3 font-semibold mt-4 transition"
          >
            {loading ? "予測中..." : "解約リスクを予測する"}
          </button>
        </div>

        {/* 結果表示 */}
        <div className="bg-gray-900 rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-4">予測結果</h2>
          {!result ? (
            <p className="text-gray-500">左のフォームから予測を実行してください</p>
          ) : (
            <div className="space-y-6">
              <div>
                <p className="text-gray-400 text-sm">解約確率</p>
                <p className="text-5xl font-bold mt-1">
                  {(result.churn_probability * 100).toFixed(1)}%
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">リスクレベル</p>
                <p className={`text-3xl font-bold mt-1 ${riskColor(result.risk_level)}`}>
                  {result.risk_level}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-2">主要因子</p>
                {result.top_factors.map((f: any, i: number) => (
                  <div key={i} className="flex justify-between bg-gray-800 rounded-lg px-4 py-2 mb-2">
                    <span>{f.feature}</span>
                    <span className="text-blue-400">{f.impact}</span>
                  </div>
                ))}
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-2">推奨施策</p>
                {result.recommended_actions.map((a: string, i: number) => (
                  <div key={i} className="bg-blue-900 rounded-lg px-4 py-2 mb-2 text-sm">
                    {a}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}