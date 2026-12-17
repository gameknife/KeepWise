import { useEffect, useState } from "react";
import { decideRefund, reviewRefunds, type RefundReview } from "../../api/desktop";
import { formatCentsShort } from "../../app/amountFormatting";

export function RefundPanel({ version, changed }: { version: number; changed: () => void }) {
  const [data, setData] = useState<RefundReview>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("pending");
  useEffect(() => {
    let active = true;
    void reviewRefunds().then(result => {
      if (active) { setData(result); setError(""); }
    }).catch(err => { if (active) setError(String(err)); });
    return () => { active = false; };
  }, [version]);

  async function decide(id: string, purchase: string | null) {
    setBusy(true);
    setError("");
    try {
      setData(await decideRefund(id, purchase));
      changed();
    } catch (err) {
      setError(String(err));
    } finally {
      setBusy(false);
    }
  }

  const rows = data?.rows ?? [];
  const pending = rows.filter(row => !row.decision);
  const linked = rows.filter(row => row.purchase);
  const duplicates = data?.duplicates ?? [];
  const visible = filter === "pending" ? pending : filter === "linked" ? linked :
    filter === "ignored" ? rows.filter(row => row.decision === "rejected") : rows;
  return (
    <section className="card panel refund-panel">
      <div className="panel-header">
        <h2>退款与重复流水</h2>
        <select aria-label="筛选退款状态" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="pending">待匹配（{pending.length}）</option>
          <option value="linked">已关联（{linked.length}）</option>
          <option value="ignored">已忽略（{rows.length - pending.length - linked.length}）</option>
          <option value="all">全部退款（{rows.length}）</option>
        </select>
      </div>
      <p className="pipeline-message">退款冲抵原消费月，手动剔除优先。解除关联后不再自动匹配，可在已忽略列表重新关联。</p>
      {error ? <p role="alert">{error}</p> : null}
      {!data ? null : !visible.length ? <p className="placeholder">此状态暂无退款</p> : visible.map(row => {
        const original = row.options.find(o => o.id === row.purchase);
        return (
          <details key={row.id}>
            <summary>
              <span>{row.date}　{row.name.replace(/\s+\d{6,}.*$/, "")}</span>
              <strong>{formatCentsShort(row.amount)}</strong>
              <span>{original ? (original.net ? "部分退款" : "全额退款") : row.decision ? "已忽略" : "待匹配"}</span>
            </summary>
            {original ? (
              <div className="refund-line">
                <span>{row.decision === "auto" ? "自动匹配" : "人工确认"} · {original.date}　原消费 {formatCentsShort(original.amount)}　{original.excluded ? "原单已剔除" : "净消费 " + formatCentsShort(original.net)}</span>
                <button disabled={busy} className="secondary-btn" onClick={() => void decide(row.id, null)}>解除关联</button>
              </div>
            ) : (
              <>
                <p>同卡、同商户、退款前 90 天内的候选消费。{!row.options.length ? "暂无匹配，请补充原账单。" : "请核实原单后关联。"}</p>
                {row.options.map(o => (
                  <div className="refund-line" key={o.id}>
                    <span>{o.date}　{formatCentsShort(o.amount)}　可退 {formatCentsShort(o.net)} {o.excluded ? "· 原单已剔除" : ""}　记录编号末六位 {o.id.slice(-6)}</span>
                    <button disabled={busy || o.net < row.amount} className="secondary-btn" onClick={() => void decide(row.id, o.id)}>确认关联</button>
                  </div>
                ))}
                {!row.decision ? <button className="secondary-btn" disabled={busy} onClick={() => void decide(row.id, null)}>忽略此退款</button> : null}
              </>
            )}
          </details>
        );
      })}
      {duplicates.length ? (
        <details>
          <summary>已合并重复流水 · {duplicates.length} 组，保留原始记录</summary>
          {duplicates.map((d, i) => <div className="refund-line" key={i}>{d.date}　{d.name}　{formatCentsShort(d.amount)}　已忽略 {d.count} 条重复记录</div>)}
        </details>
      ) : null}
    </section>
  );
}
