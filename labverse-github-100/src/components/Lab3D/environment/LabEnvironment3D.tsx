// src/components/Lab3D/environment/LabEnvironment3D.tsx
// Phòng thí nghiệm hóa học 3D hoàn chỉnh bao quanh 360° (U-shaped modern research lab):
// - 4 bức tường kín (tường gạch men trắng sau, cửa sổ trời & Bảng Tuần Hoàn bên trái, ống hút khí & Bảng An Toàn bên phải, trần đèn LED, sàn gạch lab)
// - Hệ bàn đá Epoxy chữ U có bồn rửa Inox vòi cổ ngỗng, ổ cắm điện lab, giá gỗ ống nghiệm màu, bình tia nước cất, cân phân tích điện tử, cối chày sứ
// - Tích hợp InteractiveReagentShelves3D chứa đủ 65/65 hóa chất tương tác trực tiếp bằng chuột!
import React, { useMemo } from 'react';
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei';
import {
  getCeilingTileTexture,
  getFloorTileTexture,
  getLcdScaleTexture,
  getPeriodicPosterTexture,
  getResinTextures,
  getSafetyPosterTexture,
  getTileTextures,
  getWhiteboardTexture,
} from '../realism/proceduralTextures';
import { createFresnelGlassMaterial, sharedMaterials } from '../equipment/materials';
import { ULTRA_4K_PROFILE } from '../realism/RenderPipeline';
import { InteractiveReagentShelves3D } from './InteractiveReagentShelves3D';
import * as THREE from 'three';

const clearTubeMat = createFresnelGlassMaterial({
  color: '#f2f9ff',
  edgeTint: '#cbe8e4',
  baseAlpha: 0.03,
  fresnelAlpha: 0.48,
  fresnelPower: 2.8,
  roughness: 0.025,
  envMapIntensity: 1.5,
  specBoost: 1.35,
  edgeDarken: 0.32,
});

/** Góc trái: Giá gỗ 4 ống nghiệm màu + Bình tia nước cất + Bồn rửa Inox & vòi cổ ngỗng */
const LeftLabStation: React.FC = () => {
  const tubeColors = ['#0284c7', '#d97706', '#7e22ce', '#e11d48'];
  const woodMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#9a6b3e', roughness: 0.72, metalness: 0.02 }), []);
  const ldpeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#eef4f8', roughness: 0.42, transparent: true, opacity: 0.92 }), []);

  return (
    <group>
      {/* Giá gỗ 4 ống nghiệm màu + Bình tia ở góc sau trái */}
      <group position={[-3.35, 0, -1.2]} rotation={[0, 0.3, 0]}>
        <RoundedBox args={[0.92, 0.032, 0.24]} radius={0.008} smoothness={2} position={[0, 0.016, 0]} material={woodMat} receiveShadow />
        <RoundedBox args={[0.92, 0.026, 0.24]} radius={0.008} smoothness={2} position={[0, 0.34, 0]} material={woodMat} />
        {[-0.42, 0.42].map((x) => (
          <mesh key={x} position={[x, 0.175, 0]} material={woodMat}>
            <cylinderGeometry args={[0.018, 0.018, 0.34, 12]} />
          </mesh>
        ))}
        {tubeColors.map((col, i) => {
          const tx = -0.27 + i * 0.18;
          return (
            <group key={col} position={[tx, 0.04, 0]}>
              <mesh position={[0, 0.17, 0]}>
                <cylinderGeometry args={[0.042, 0.042, 0.3, 14]} />
                <meshStandardMaterial color={col} roughness={0.14} transparent opacity={0.82} />
              </mesh>
              <mesh position={[0, 0.32, 0]} material={clearTubeMat} dispose={null} renderOrder={10}>
                <cylinderGeometry args={[0.048, 0.048, 0.62, 16, 1, true]} />
              </mesh>
              <mesh position={[0, 0.63, 0]} rotation={[Math.PI / 2, 0, 0]} material={clearTubeMat} dispose={null}>
                <torusGeometry args={[0.049, 0.005, 8, 16]} />
              </mesh>
            </group>
          );
        })}

        {/* Bình tia nước cất */}
        <group position={[0.74, 0, 0.1]}>
          <mesh position={[0, 0.22, 0]} material={ldpeMat}>
            <cylinderGeometry args={[0.125, 0.125, 0.44, 18]} />
          </mesh>
          <mesh position={[0, 0.47, 0]} material={ldpeMat}>
            <cylinderGeometry args={[0.052, 0.125, 0.08, 18]} />
          </mesh>
          <mesh position={[0, 0.54, 0]}>
            <cylinderGeometry args={[0.058, 0.058, 0.07, 16]} />
            <meshStandardMaterial color="#0284c7" roughness={0.38} />
          </mesh>
          <mesh position={[0.06, 0.65, 0]} rotation={[0, 0, -0.55]} material={ldpeMat}>
            <cylinderGeometry args={[0.009, 0.011, 0.24, 10]} />
          </mesh>
        </group>
      </group>

      {/* Bồn rửa phòng thí nghiệm Inox + vòi cổ ngỗng ở cánh bàn bên trái */}
      <group position={[-4.2, 0.004, 1.35]}>
        <mesh material={sharedMaterials.brushedSteel} dispose={null}>
          <boxGeometry args={[0.72, 0.016, 0.88]} />
        </mesh>
        <mesh position={[0, 0.006, 0]}>
          <boxGeometry args={[0.6, 0.012, 0.74]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.65} />
        </mesh>
        {/* Vòi nước cổ ngỗng Inox */}
        <mesh position={[-0.3, 0.22, 0]} material={sharedMaterials.chrome} dispose={null}>
          <cylinderGeometry args={[0.018, 0.022, 0.44, 12]} />
        </mesh>
        <mesh position={[-0.18, 0.44, 0]} rotation={[0, 0, 0]} material={sharedMaterials.chrome} dispose={null}>
          <torusGeometry args={[0.12, 0.016, 10, 20, Math.PI]} />
        </mesh>
        <mesh position={[-0.06, 0.39, 0]} material={sharedMaterials.chrome} dispose={null}>
          <cylinderGeometry args={[0.015, 0.012, 0.1, 10]} />
        </mesh>
      </group>
    </group>
  );
};

/** Góc phải: Cân phân tích điện tử + Cối chày sứ */
const RightLabStation: React.FC = () => {
  const lcdTex = useMemo(() => getLcdScaleTexture(), []);
  return (
    <group position={[3.35, 0, -1.15]} rotation={[0, -0.32, 0]}>
      <RoundedBox args={[0.76, 0.13, 0.86]} radius={0.025} smoothness={2} position={[0, 0.065, 0]} receiveShadow>
        <meshStandardMaterial color="#e5eaef" roughness={0.34} metalness={0.08} />
      </RoundedBox>
      <mesh position={[0, 0.145, -0.08]} material={sharedMaterials.brushedSteel} dispose={null}>
        <cylinderGeometry args={[0.25, 0.26, 0.024, 24]} />
      </mesh>
      <mesh position={[0, 0.115, 0.36]} rotation={[-0.35, 0, 0]}>
        <planeGeometry args={[0.42, 0.14]} />
        <meshStandardMaterial map={lcdTex} emissive="#10b981" emissiveMap={lcdTex} emissiveIntensity={0.45} roughness={0.2} />
      </mesh>
      <group position={[-0.68, 0, 0.18]}>
        <mesh position={[0, 0.12, 0]} material={sharedMaterials.porcelain} dispose={null}>
          <cylinderGeometry args={[0.19, 0.12, 0.24, 22]} />
        </mesh>
        <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]} material={sharedMaterials.porcelain} dispose={null}>
          <torusGeometry args={[0.18, 0.016, 10, 22]} />
        </mesh>
        <mesh position={[0.07, 0.26, 0.02]} rotation={[0.15, 0, -0.48]} material={sharedMaterials.porcelainMatte} dispose={null}>
          <capsuleGeometry args={[0.032, 0.26, 6, 12]} />
        </mesh>
      </group>
    </group>
  );
};

export const LabEnvironment3D: React.FC = React.memo(() => {
  const resin = useMemo(() => getResinTextures(), []);
  const tiles = useMemo(() => getTileTextures(), []);
  const floorTex = useMemo(() => getFloorTileTexture(), []);
  const ceilingTex = useMemo(() => getCeilingTileTexture(), []);
  const whiteboardTex = useMemo(() => getWhiteboardTexture(), []);
  const poster = useMemo(() => getSafetyPosterTexture(), []);
  const periodicPoster = useMemo(() => getPeriodicPosterTexture(), []);
  const isCompactViewport = typeof window !== 'undefined' && window.innerWidth < 768;
  const shadowSize = isCompactViewport ? 1024 : ULTRA_4K_PROFILE.shadowMapSize;

  return (
    <group>
      <color attach="background" args={['#2b384c']} />
      <fog attach="fog" args={['#2b384c', 18, 38]} />

      {/* HDRI Studio nội bộ 100% offline — vòm phòng sáng 360° + dải đèn trước/sau/hai bên giúp gương bạc Ag & inox phản chiếu sáng bóng, KHÔNG bị đen! */}
      <Environment resolution={ULTRA_4K_PROFILE.envResolution} frames={1}>
        {/* Vòm môi trường phòng Lab sáng dịu 360° chống nền đen cubemap */}
        <mesh scale={24}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial side={THREE.BackSide} color="#9eb4cb" />
        </mesh>
        {/* Nền bàn đá bên dưới tạo đường chân trời tương phản kim loại chân thực */}
        <mesh position={[0, -5.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[36, 36]} />
          <meshBasicMaterial color="#4a5a6e" />
        </mesh>
        {/* Đèn trần phòng Lab */}
        <Lightformer form="rect" intensity={1.85} color="#f8fbff" position={[0, 6.0, 0.5]} rotation={[Math.PI / 2, 0, 0]} scale={[11, 5.5, 1]} />
        {/* Đèn mềm phía trước (+Z hướng về phía camera) giúp mặt trước gương bạc & ống nghiệm sáng lấp lánh */}
        <Lightformer form="rect" intensity={1.75} color="#f8fbff" position={[0, 2.3, 6.2]} rotation={[0, Math.PI, 0]} scale={[9.5, 4.4, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[-3.8, 2.1, 4.6]} rotation={[0, Math.PI * 0.78, 0]} scale={[1.4, 5.0, 1]} />
        <Lightformer form="rect" intensity={2.2} color="#eef6ff" position={[3.8, 2.1, 4.6]} rotation={[0, -Math.PI * 0.78, 0]} scale={[1.4, 5.0, 1]} />
        {/* Dải phản chiếu hai bên tạo vệt sáng dọc đặc trưng trên thủy tinh & kim loại */}
        <Lightformer form="rect" intensity={3.1} color="#ffffff" position={[-5.4, 2.0, 1.4]} rotation={[0, Math.PI / 2.2, 0]} scale={[1.1, 5.4, 1]} />
        <Lightformer form="rect" intensity={2.8} color="#e6f2ff" position={[5.4, 2.1, 1.2]} rotation={[0, -Math.PI / 2.2, 0]} scale={[1.1, 5.2, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#fff5e4" position={[-4.8, 3.0, -2.0]} rotation={[0, Math.PI / 3, 0]} scale={[2.6, 3.2, 1]} />
        <Lightformer form="rect" intensity={1.3} color="#dbeafe" position={[0, 2.4, -5.2]} scale={[8.5, 3.4, 1]} />
      </Environment>

      {/* Chiếu sáng phòng thí nghiệm 360° đồng đều — tường trước, tường sau & trần đều sáng rõ, không bao giờ tối đen */}
      <hemisphereLight args={['#f1f7ff', '#3b4a5e', 0.88]} />
      <directionalLight
        position={[3.6, 5.8, 4.2]}
        intensity={1.45}
        color="#fffbf2"
        castShadow
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-camera-left={-5.0}
        shadow-camera-right={5.0}
        shadow-camera-top={4.0}
        shadow-camera-bottom={-4.0}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-4.2, 3.2, -1.8]} intensity={0.62} color="#dbeafe" />
      {/* Đèn hắt chiếu sáng khu vực nửa phòng phía sau lưng người dùng khi xoay 180° */}
      <pointLight position={[0, 3.3, 3.8]} intensity={2.6} distance={11} decay={1.6} color="#f1f5f9" />

      {/* ================================================================= */}
      {/* BÀN ĐÁ EPOXY CHỮ U + TỦ THÉP PHÒNG THÍ NGHIỆM                       */}
      {/* ================================================================= */}
      {/* Mặt bàn chính */}
      <RoundedBox args={[9.8, 0.24, 4.3]} radius={0.028} smoothness={2} position={[0, -0.12, 0.05]} receiveShadow>
        <meshStandardMaterial
          map={resin.map}
          roughnessMap={resin.roughnessMap}
          bumpMap={resin.bumpMap}
          bumpScale={0.004}
          roughness={0.86}
          metalness={0.04}
        />
      </RoundedBox>
      {/* Hai cánh bàn phụ dọc tường trái & phải tạo bố cục phòng thí nghiệm chữ U */}
      {[-4.32, 4.32].map((x) => (
        <group key={x} position={[x, -0.12, 2.8]}>
          <RoundedBox args={[1.15, 0.24, 2.1]} radius={0.024} smoothness={2} receiveShadow>
            <meshStandardMaterial map={resin.map} roughnessMap={resin.roughnessMap} roughness={0.85} metalness={0.04} />
          </RoundedBox>
          <mesh position={[0, -1.05, 0]}>
            <boxGeometry args={[1.05, 1.9, 1.95]} />
            <meshStandardMaterial color="#1f2937" roughness={0.55} metalness={0.28} />
          </mesh>
        </group>
      ))}

      {/* Gờ chắn nước Epoxy phía sau bàn + ổ cắm điện phòng thí nghiệm */}
      <mesh position={[0, 0.08, -2.02]} receiveShadow>
        <boxGeometry args={[9.8, 0.16, 0.11]} />
        <meshStandardMaterial map={resin.map} roughnessMap={resin.roughnessMap} roughness={0.78} metalness={0.06} />
      </mesh>
      {[-2.2, 2.2].map((x) => (
        <group key={x} position={[x, 0.28, -2.09]}>
          <mesh>
            <boxGeometry args={[0.24, 0.14, 0.03]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
          </mesh>
          <mesh position={[-0.05, 0, 0.017]}>
            <boxGeometry args={[0.06, 0.06, 0.01]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0.05, 0, 0.017]}>
            <boxGeometry args={[0.06, 0.06, 0.01]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </group>
      ))}

      {/* Hệ tủ thép & ngăn kéo phòng thí nghiệm bên dưới bàn chính */}
      <mesh position={[0, -1.24, 0]} receiveShadow>
        <boxGeometry args={[9.4, 2.0, 3.85]} />
        <meshStandardMaterial color="#1f2937" roughness={0.55} metalness={0.28} />
      </mesh>
      {[-3.0, -1.0, 1.0, 3.0].map((x) => (
        <group key={x} position={[x, -0.52, 1.95]}>
          <mesh material={sharedMaterials.brushedSteel} dispose={null}>
            <boxGeometry args={[0.52, 0.035, 0.04]} />
          </mesh>
          <mesh position={[0, -0.68, 0]} material={sharedMaterials.brushedSteel} dispose={null}>
            <boxGeometry args={[0.52, 0.035, 0.04]} />
          </mesh>
        </group>
      ))}

      {/* Bóng tiếp xúc bàn */}
      <ContactShadows
        position={[0, 0.002, 0]}
        opacity={0.52}
        scale={10.5}
        blur={1.85}
        far={2.6}
        resolution={256}
        frames={1}
        color="#020617"
      />

      {/* ================================================================= */}
      {/* KIẾN TRÚC PHÒNG THÍ NGHIỆM KHÉP KÍN 360° (4 TƯỜNG, SÀN, TRẦN ĐÈN)  */}
      {/* ================================================================= */}
      {/* Sàn gạch chống trượt phòng thí nghiệm (phủ kín hoàn toàn mép tường) */}
      <mesh position={[0, -2.24, 1.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[11.2, 9.2]} />
        <meshStandardMaterial map={floorTex} roughness={0.62} metalness={0.05} />
      </mesh>

      {/* Tường sau ốp gạch men trắng sứ */}
      <mesh position={[0, 1.2, -2.12]} receiveShadow>
        <planeGeometry args={[10.8, 7.6]} />
        <meshStandardMaterial
          map={tiles.map}
          bumpMap={tiles.bumpMap}
          bumpScale={0.02}
          color="#dde5ee"
          roughness={0.32}
          metalness={0.03}
        />
      </mesh>

      {/* Tường bên trái (ốp gạch men + cửa sổ sáng bầu trời + Bảng Tuần Hoàn IUPAC) */}
      <mesh position={[-4.88, 1.2, 1.8]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[8.8, 7.6]} />
        <meshStandardMaterial map={tiles.map} color="#d5dfe9" roughness={0.38} />
      </mesh>
      {/* Cửa sổ lớn lấy sáng tự nhiên trên tường trái phía sau lưng */}
      <group position={[-4.84, 2.25, 3.3]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[2.3, 1.6, 0.06]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[2.12, 1.42]} />
          <meshBasicMaterial color="#e0f2fe" />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <boxGeometry args={[0.05, 1.46, 0.02]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
      </group>
      {/* Bảng Tuần Hoàn Các Nguyên Tố Hóa Học treo phía trên kệ trái */}
      <group position={[-4.84, 3.02, 0.15]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[2.38, 1.42, 0.035]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[2.28, 1.32]} />
          <meshStandardMaterial map={periodicPoster} roughness={0.52} />
        </mesh>
      </group>

      {/* Tường bên phải (ốp gạch men + Bảng Nội Quy An Toàn + Ống hút khí phòng Lab) */}
      <mesh position={[4.88, 1.2, 1.8]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[8.8, 7.6]} />
        <meshStandardMaterial map={tiles.map} color="#d5dfe9" roughness={0.38} />
      </mesh>
      {/* Bảng nội quy an toàn treo góc phải sau */}
      <group position={[4.84, 2.92, 0.15]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[1.05, 1.36, 0.032]} />
          <meshStandardMaterial color="#1e293b" roughness={0.48} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[0.96, 1.26]} />
          <meshStandardMaterial map={poster} roughness={0.55} />
        </mesh>
      </group>
      {/* Ống hút khí tủ độc bằng inox góc phải gần cửa */}
      <group position={[4.42, 3.25, 2.8]}>
        <mesh material={sharedMaterials.brushedSteel} dispose={null}>
          <cylinderGeometry args={[0.18, 0.18, 1.8, 16]} />
        </mesh>
        <mesh position={[0, -0.95, 0]} material={sharedMaterials.brushedSteel} dispose={null}>
          <coneGeometry args={[0.42, 0.34, 16]} />
        </mesh>
      </group>

      {/* Tường sau lưng người dùng (kiến trúc phòng Lab sáng rõ: cửa đôi + bảng trắng + bình chữa cháy — tuyệt đối không còn khoảng trống đen!) */}
      <group position={[0, 0, 5.65]} rotation={[0, Math.PI, 0]}>
        {/* Nền tường ốp gạch men + sơn sáng sạch sẽ */}
        <mesh position={[0, 1.2, 0]}>
          <planeGeometry args={[10.8, 7.6]} />
          <meshStandardMaterial map={tiles.map} color="#d5e0ec" roughness={0.44} metalness={0.02} />
        </mesh>
        {/* Lam ốp chân tường màu ghi xám + nẹp nhôm ngang */}
        <mesh position={[0, -1.1, 0.015]}>
          <planeGeometry args={[10.4, 2.3]} />
          <meshStandardMaterial color="#475569" roughness={0.62} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.06, 0.028]} material={sharedMaterials.brushedSteel} dispose={null}>
          <boxGeometry args={[10.2, 0.06, 0.03]} />
        </mesh>

        {/* Cửa đôi phòng thí nghiệm có ô kính quan sát + tay đẩy inox + đèn EXIT */}
        <group position={[2.25, -0.35, 0.04]}>
          {/* Khung cửa thép */}
          <mesh>
            <boxGeometry args={[2.08, 3.68, 0.08]} />
            <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.35} />
          </mesh>
          {/* 2 cánh cửa sơn tĩnh điện xanh ghi */}
          {[-0.48, 0.48].map((dx) => (
            <group key={dx} position={[dx, -0.02, 0.04]}>
              <mesh>
                <boxGeometry args={[0.92, 3.52, 0.05]} />
                <meshStandardMaterial color="#64748b" roughness={0.42} metalness={0.18} />
              </mesh>
              {/* Ô kính quan sát hành lang */}
              <mesh position={[0, 0.72, 0.03]}>
                <planeGeometry args={[0.52, 1.12]} />
                <meshStandardMaterial color="#bae6fd" emissive="#93c5fd" emissiveIntensity={0.25} roughness={0.18} />
              </mesh>
              {/* Thanh đẩy inox */}
              <mesh position={[0, -0.1, 0.045]} material={sharedMaterials.chrome} dispose={null}>
                <boxGeometry args={[0.68, 0.065, 0.045]} />
              </mesh>
            </group>
          ))}
          {/* Biển EXIT xanh phát sáng phía trên cửa */}
          <mesh position={[0, 2.12, 0.04]}>
            <boxGeometry args={[0.72, 0.24, 0.06]} />
            <meshStandardMaterial color="#065f46" emissive="#10b981" emissiveIntensity={0.85} roughness={0.3} />
          </mesh>
        </group>

        {/* Bình chữa cháy CO₂ đỏ gắn tường cạnh cửa thoát hiểm */}
        <group position={[0.65, -0.78, 0.16]}>
          <mesh>
            <cylinderGeometry args={[0.11, 0.11, 0.72, 18]} />
            <meshStandardMaterial color="#dc2626" roughness={0.3} metalness={0.22} />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <sphereGeometry args={[0.11, 16, 12]} />
            <meshStandardMaterial color="#dc2626" roughness={0.3} metalness={0.22} />
          </mesh>
          <mesh position={[0, 0.54, 0]} material={sharedMaterials.chrome} dispose={null}>
            <cylinderGeometry args={[0.032, 0.038, 0.12, 12]} />
          </mesh>
          <mesh position={[0.13, 0.34, 0.03]} rotation={[0, 0, -0.35]}>
            <cylinderGeometry args={[0.025, 0.055, 0.32, 12]} />
            <meshStandardMaterial color="#0f172a" roughness={0.65} />
          </mesh>
        </group>

        {/* Bảng trắng ghi chú quy tắc & phương trình hóa học */}
        <group position={[-1.95, 1.55, 0.04]}>
          <mesh>
            <boxGeometry args={[3.48, 1.78, 0.05]} />
            <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.032]}>
            <planeGeometry args={[3.34, 1.64]} />
            <meshStandardMaterial map={whiteboardTex} roughness={0.32} />
          </mesh>
          {/* Khay đựng bút lông */}
          <mesh position={[0, -0.9, 0.08]} material={sharedMaterials.brushedSteel} dispose={null}>
            <boxGeometry args={[2.2, 0.04, 0.1]} />
          </mesh>
        </group>
      </group>

      {/* Trần thả tiêu âm khung nhôm T-bar + 4 máng đèn LED âm trần dịu mắt + ống gió inox — nhìn lên trần sắc nét, KHÔNG còn khoảng trắng trống! */}
      <mesh position={[0, 4.18, 1.8]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[11.2, 9.2]} />
        <meshStandardMaterial map={ceilingTex} roughness={0.78} metalness={0.08} />
      </mesh>
      {[
        [-2.2, -0.15],
        [2.2, -0.15],
        [-2.2, 3.15],
        [2.2, 3.15],
      ].map(([lx, lz]) => (
        <group key={`${lx}_${lz}`} position={[lx, 4.14, lz]}>
          {/* Khung nhôm đèn LED âm trần */}
          <mesh>
            <boxGeometry args={[1.38, 0.05, 1.85]} />
            <meshStandardMaterial color="#64748b" roughness={0.4} metalness={0.48} />
          </mesh>
          {/* Tấm tán sáng LED dịu (không cháy trắng) */}
          <mesh position={[0, -0.028, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.24, 1.7]} />
            <meshStandardMaterial color="#e6f0fa" emissive="#dbeafe" emissiveIntensity={0.68} roughness={0.35} />
          </mesh>
          {/* Thanh chia tán quang nhôm */}
          {[-0.45, 0, 0.45].map((dz) => (
            <mesh key={dz} position={[0, -0.032, dz]} material={sharedMaterials.brushedSteel} dispose={null}>
              <boxGeometry args={[1.26, 0.014, 0.035]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Hệ ống thông gió trần & đầu báo khói phòng thí nghiệm */}
      <mesh position={[0, 3.92, -1.65]} rotation={[0, 0, Math.PI / 2]} material={sharedMaterials.brushedSteel} dispose={null}>
        <cylinderGeometry args={[0.14, 0.14, 9.8, 16]} />
      </mesh>
      <mesh position={[0, 3.92, 1.55]} rotation={[0, 0, Math.PI / 2]} material={sharedMaterials.brushedSteel} dispose={null}>
        <cylinderGeometry args={[0.12, 0.12, 9.8, 14]} />
      </mesh>
      {[-3.2, 0, 3.2].map((dx) => (
        <mesh key={dx} position={[dx, 4.12, 1.55]} material={sharedMaterials.brushedSteel} dispose={null}>
          <cylinderGeometry args={[0.16, 0.18, 0.08, 16]} />
        </mesh>
      ))}

      {/* ================================================================= */}
      {/* TOÀN BỘ 65 HÓA CHẤT TƯƠNG TÁC XẾP TRÊN 3 HỆ KỆ XUNG QUANH           */}
      {/* ================================================================= */}
      <InteractiveReagentShelves3D />

      {/* Đạo cụ phòng lab hai góc bàn (Bồn rửa Inox, Giá ống nghiệm, Cân điện tử, Cối chày sứ) */}
      <LeftLabStation />
      <RightLabStation />
    </group>
  );
});
