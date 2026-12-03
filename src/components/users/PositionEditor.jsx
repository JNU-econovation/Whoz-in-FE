import React, {useRef, useState} from 'react';
import {customFetch} from '../../api/customFetch';
import {fetchAndUpdateMemberCache} from '../../api/storeMemberInfo';
import styled from 'styled-components';

const FieldLine = styled.div`
  display:flex;align-items:center;gap:8px;min-height:44px;flex-wrap:wrap;
  > button {min-height:44px;min-width:44px;background:transparent;color:#1e65b4;
    font:inherit;font-size:14px;border:0;cursor:pointer;}
`;
const Sheet = styled.dialog`
  box-sizing:border-box;position:fixed;inset:auto 0 0;margin:0 auto;
  width:min(100%,460px);max-width:100%;max-height:90dvh;overflow:auto;
  border:0;border-radius:30px 30px 0 0;background:white;color:#1f2024;
  padding:24px clamp(20px,8vw,32px) max(24px,env(safe-area-inset-bottom));
  box-shadow:0 -2px 10px #0002;font-family:inherit;
  &::backdrop{background:#0005}
  h2{margin:0 0 20px;font-size:22px;color:#101740}
  fieldset{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;
    min-width:0;margin:0;padding:0;border:0}
  label{position:relative;cursor:pointer}
  label input{position:absolute;inset:0;margin:0;width:100%;height:100%;opacity:0;cursor:pointer}
  label span{display:grid;min-height:46px;place-items:center;border-radius:14px;
    box-sizing:border-box;background:white;border:1px solid #d4d6dd;font-size:16px}
  input:checked+span{border:2px solid #2a86ff;color:#145fb8;background:#f4f8ff;font-weight:700}
  input:focus-visible+span{outline:2px solid #101740;outline-offset:2px}
  footer{display:flex;gap:8px;margin-top:24px}
  footer button{flex:1;min-height:46px;border:0;border-radius:16px;color:#535353;
    background:#e4e4e4;font:inherit;font-weight:600;cursor:pointer}
  footer button:first-child{background:#f0f2f5;font-weight:400}
  footer button:disabled{color:#888;background:#f0f2f5;cursor:default}
`;

const positions = ['FE', 'BE', 'APP', 'GAME', 'PM', 'DE'];

export default function PositionEditor({memberId, position}) {
  const [lastSaved, setLastSaved] = useState(null);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const sheet = useRef(null);
  const current = lastSaved ?? (position || '').toUpperCase();

  function open() {
    setDraft(current);
    setError('');
    sheet.current.showModal();
  }

  async function save() {
    if (saving || draft === current || !positions.includes(draft)) return;
    setSaving(true);
    setError('');
    try {
      await customFetch(process.env.REACT_APP_BACKEND_BASEURL + '/api/v1/members/me/position', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({position: draft}),
      });
      setLastSaved(draft);
      await fetchAndUpdateMemberCache(memberId);
      sheet.current?.close();
    } catch (cause) {
      setError(cause.message || '분야를 저장하지 못했어요. 다시 시도해 주세요.');
    } finally {
      setSaving(false);
    }
  }

  return <>
    <FieldLine>
      <span aria-live="polite">분야: {current || '미설정'}</span>
      <button type="button" onClick={open} aria-label="분야 변경" aria-haspopup="dialog">변경</button>
    </FieldLine>
    <Sheet ref={sheet} aria-labelledby="own-position-title" onCancel={event => {if (saving) event.preventDefault();}}>
      <h2 id="own-position-title">분야 변경</h2>
      <fieldset aria-label="분야" disabled={saving}>
        {positions.map(code => <label key={code}>
          <input type="radio" name="position" value={code} checked={draft === code}
            onChange={() => setDraft(code)} />
          <span>{code}</span>
        </label>)}
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <footer>
        <button type="button" onClick={() => sheet.current.close()} disabled={saving}>취소</button>
        <button type="button" onClick={save} disabled={saving || draft === current}>
          {saving ? '저장 중…' : '저장'}
        </button>
      </footer>
    </Sheet>
  </>;
}
