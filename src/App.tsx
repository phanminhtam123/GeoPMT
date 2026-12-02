/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { initGeometryApp } from './geometryEngine.js';

export default function App() {
  useEffect(() => {
    initGeometryApp();
  }, []);

  return (
    <>
      <div id="top">
        <button className="tab on" data-m="2d">
          Hình học phẳng
        </button>
        <button className="tab" data-m="3d">
          Hình không gian
        </button>
        <button className="tab" data-m="int">
          Tích phân
        </button>
        <button className="tab" data-m="fn">
          Đồ thị hàm số
        </button>
        <button className="tab" data-m="sol">
          Khối đặc biệt
        </button>
      </div>
      <div className="row" id="tb" />
      <div className="row" id="ex" />
      <div id="w">
        <canvas id="cv" />
        <div id="teb" />
        <div id="fm" className="pnl">
          <div className="ph">
            <b>Công thức</b>
            <button className="b pm" data-pa="min" title="Thu gọn / mở rộng">
              −
            </button>
            <button className="b pm" data-pa="x" title="Ẩn bảng">
              ✕
            </button>
          </div>
          <div className="pb" id="fmb" />
        </div>
        <div id="ms" className="pnl">
          <div className="ph">
            <b>Số đo</b>
            <button className="b pm" data-pa="min" title="Thu gọn / mở rộng">
              −
            </button>
            <button className="b pm" data-pa="x" title="Ẩn bảng">
              ✕
            </button>
          </div>
          <div className="pb" id="msb" />
        </div>
        <div id="rs" className="pnl">
          <div className="ph">
            <b>Kết quả tính toán</b>
            <button className="b pm" data-pa="min" title="Thu gọn / mở rộng">
              −
            </button>
            <button className="b pm" data-pa="x" title="Ẩn bảng">
              ✕
            </button>
          </div>
          <div className="pb" id="rsb" />
        </div>
        <div id="pr" className="pnl">
          <div className="ph">
            <b>Thuộc tính</b>
            <button className="b pm" data-pa="min" title="Thu gọn / mở rộng">
              −
            </button>
            <button className="b pm" data-pa="x" title="Ẩn bảng">
              ✕
            </button>
          </div>
          <div className="pb" id="prb" />
        </div>
        <div id="s3" className="pnl">
          <div className="ph">
            <b>Tuỳ chọn xem khối 3D</b>
            <button className="b pm" data-pa="min" title="Thu gọn / mở rộng">
              −
            </button>
            <button className="b pm" data-pa="x" title="Ẩn bảng">
              ✕
            </button>
          </div>
          <div className="pb" id="s3b">
            <label>
              Kiểu hiển thị{' '}
              <select data-v="mode" defaultValue="solid">
                <option value="solid">Khối đặc</option>
                <option value="glass">Trong suốt</option>
                <option value="wire">Khung lưới</option>
                <option value="both">Đặc + nét đậm</option>
              </select>
            </label>
            <label>
              Màu khối <input type="color" data-v="cf" defaultValue="#4f8cff" />
            </label>
            <label>
              Màu nét <input type="color" data-v="ce" defaultValue="#1f2430" />
            </label>
            <label>
              Độ trong suốt{' '}
              <input
                type="range"
                data-v="op"
                min="0.1"
                max="0.9"
                step="0.05"
                defaultValue="0.45"
                style={{ width: 100 }}
              />
            </label>
            <label>
              <span>
                <input type="checkbox" data-v="axes" /> Hiện trục toạ độ
              </span>
            </label>
            <label>
              <span>
                <input type="checkbox" data-v="persp" /> Nhìn phối cảnh
              </span>
            </label>
            <label>
              <span>
                <input type="checkbox" data-v="auto" /> Tự xoay
              </span>
            </label>
            <div style={{ borderTop: '1px solid var(--bd)', margin: '6px 0' }} />
            <label>
              <span>
                <input type="checkbox" data-v="sec" /> Mặt phẳng cắt (thiết diện)
              </span>
            </label>
            <label>
              Vị trí{' '}
              <input
                type="range"
                data-v="u"
                min="0"
                max="1"
                step="0.01"
                defaultValue="0.5"
                style={{ width: 120 }}
              />
            </label>
            <label>
              <span>
                <input type="checkbox" data-v="clip" /> Cắt bỏ phần phía sau mặt cắt
              </span>
            </label>
            <div id="s3i" style={{ lineHeight: 1.7 }} />
            <div style={{ borderTop: '1px solid var(--bd)', margin: '6px 0' }} />
            <div>Góc nhìn nhanh:</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
              <button className="b" data-view="front" style={{ padding: '3px 8px' }}>
                Trước
              </button>
              <button className="b" data-view="back" style={{ padding: '3px 8px' }}>
                Sau
              </button>
              <button className="b" data-view="left" style={{ padding: '3px 8px' }}>
                Trái
              </button>
              <button className="b" data-view="right" style={{ padding: '3px 8px' }}>
                Phải
              </button>
              <button className="b" data-view="top" style={{ padding: '3px 8px' }}>
                Trên
              </button>
              <button className="b" data-view="bottom" style={{ padding: '3px 8px' }}>
                Dưới
              </button>
              <button className="b" data-view="iso" style={{ padding: '3px 8px' }}>
                Chéo 1
              </button>
              <button className="b" data-view="iso2" style={{ padding: '3px 8px' }}>
                Chéo 2
              </button>
            </div>
          </div>
        </div>
        <div id="sg" className="pnl">
          <div className="ph">
            <b>Chọn khối (kèm ảnh minh hoạ)</b>
            <button className="b pm" data-pa="x" title="Đóng">
              ✕
            </button>
          </div>
          <div className="pb" id="sgb" />
        </div>
        <div id="so" className="pnl">
          <div className="ph">
            <b>Công thức và cách tính thể tích</b>
            <button className="b pm" data-pa="min" title="Thu gọn / mở rộng">
              −
            </button>
            <button className="b pm" data-pa="x" title="Ẩn bảng">
              ✕
            </button>
          </div>
          <div className="pb" id="sob" />
        </div>
        <div id="sv" className="pnl">
          <div className="ph">
            <b>Cách giải</b>
            <button className="b pm" data-pa="min" title="Thu gọn / mở rộng">
              −
            </button>
            <button className="b pm" data-pa="x" title="Ẩn bảng">
              ✕
            </button>
          </div>
          <div className="pb" id="svb" />
          <div
            style={{
              marginTop: 6,
              borderTop: '1px solid var(--bd)',
              paddingTop: 6,
              fontSize: 12,
            }}
          >
            Thêm điểm theo toạ độ:{' '}
            <input id="svn" placeholder="Tên" style={{ width: 38 }} />{' '}
            <input id="svx" placeholder="x" style={{ width: 44 }} />{' '}
            <input id="svy" placeholder="y" style={{ width: 44 }} />{' '}
            <button className="b" id="svadd" style={{ padding: '3px 8px' }}>
              Thêm
            </button>
          </div>
          <div style={{ marginTop: 6, fontSize: 12 }}>
            Màu nền tiêu đề:{' '}
            <input
              type="color"
              id="svc"
              defaultValue="#2563eb"
              style={{
                width: 34,
                height: 24,
                padding: 0,
                border: 0,
                background: 'none',
                verticalAlign: 'middle',
              }}
            />{' '}
            <button className="b" id="svcr" style={{ padding: '3px 8px' }}>
              Theo loại
            </button>
          </div>
        </div>
        <div id="gr" className="pnl">
          <div className="ph">
            <b>Miền phẳng và diện tích</b>
            <button className="b pm" data-pa="min" title="Thu gọn / mở rộng">
              −
            </button>
            <button className="b pm" data-pa="x" title="Ẩn bảng">
              ✕
            </button>
          </div>
          <div className="pb" id="grb" />
        </div>
        <div id="gl" className="pnl">
          <div className="ph">
            <b>Hàm số</b>
            <button className="b pm" data-pa="min" title="Thu gọn / mở rộng">
              −
            </button>
            <button className="b pm" data-pa="x" title="Ẩn bảng">
              ✕
            </button>
          </div>
          <div className="pb" id="glb" />
        </div>
        <div id="gk" className="pnl">
          <div className="ph">
            <b>Khảo sát hàm số</b>
            <button className="b pm" data-pa="min" title="Thu gọn / mở rộng">
              −
            </button>
            <button className="b pm" data-pa="x" title="Ẩn bảng">
              ✕
            </button>
          </div>
          <div className="pb" id="gkb" />
        </div>
        <div id="p3" className="pnl" />
        <div id="cp" className="pnl" />
      </div>
      <div id="st" />
      <div id="pp" />
      <div id="cm" />
    </>
  );
}
