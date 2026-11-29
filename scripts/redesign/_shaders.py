import json,sys
d=json.load(open(sys.argv[1],encoding='utf-8'))
sh=d['dom']['audit']['shaders']
BOIL=set('modelMatrix modelViewMatrix projectionMatrix viewMatrix normalMatrix cameraPosition isOrthographic morphTexture _gl_DrawID sampler2D usampler2D batchingColorTexture mapTransform alphaMapTransform lightMapTransform aoMapTransform bumpMapTransform normalMapTransform displacementMapTransform emissiveMapTransform metalnessMapTransform roughnessMapTransform anisotropyMapTransform clearcoatMapTransform clearcoatNormalMapTransform clearcoatRoughnessMapTransform sheenColorMapTransform sheenRoughnessMapTransform specularMapTransform transmissionMapTransform thicknessMapTransform'.split())
for i,s in enumerate(sh):
    u=[x for x in s['uniforms'] if x not in BOIL]
    print(i, s['stage'], 'L%d'%s['lines'], 'kw=' + ','.join('%s:%d'%(k,v) for k,v in s['keywords'].items()), '| U:', ','.join(u[:26]))
