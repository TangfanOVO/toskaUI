// Check the actual mesh in all three poses. Projecting to a front-facing
// screenshot alone can hide a detached leaf several units behind the stem.
import assert from 'node:assert/strict'
import {Line3,Vector3} from 'three'
import {buildLink} from '../materials/herbarium/src/a/links.js'

// Garden emits one UV grid per blade or tube. A closed ring repeats its
// first vertex at u=1, so exclude the seam when measuring its centre.
function surfaces({tissue},positions){
  const result=[]
  for(let start=0;start<tissue.count;){
    let end=start+1
    while(end<tissue.count && (tissue.getX(end)||tissue.getY(end)))end++
    const rows=[]
    for(let i=start;i<end;){
      const first=i,centre=new Vector3()
      do{centre.add(new Vector3().fromBufferAttribute(positions,i++))}
      while(i<end && tissue.getX(i)<1)
      rows.push(centre.divideScalar(i-first))
      i++
    }
    // Petals and the pollen ovals begin at a single point. A petiole
    // begins with an open ring, even when it has the same material.
    const radius=rows[0].distanceTo(new Vector3().fromBufferAttribute(positions,start))
    result.push({leaf:tissue.getZ(start)===3,radius,rows,start,end})
    start=end
  }
  return result
}

function onStem(point,rows){
  return rows.slice(1).some((b,i)=>{
    const nearest=new Line3(rows[i],b).closestPointToPoint(point,true,new Vector3())
    return point.distanceTo(nearest)<.1
  })
}

// A sound joint alone does not prevent a wedge of daylight between
// adjacent blades. Sample the projected leaf margins every half unit.
function outline({start,end},uv,xyz){
  const bounds=new Map()
  for(const side of [0,1]){
    let prev
    for(let i=start;i<end;i++){
      if(uv.getX(i)!==side)continue
      const v=new Vector3().fromBufferAttribute(xyz,i)
      if(prev){
        const [a,b]=prev.x<v.x?[prev,v]:[v,prev]
        for(let x=Math.ceil(2*a.x)/2;x<b.x;x+=.5){
          const y=a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x)
          const [lo,hi]=bounds.get(x)||[y,y]
          bounds.set(x,[Math.min(lo,y),Math.max(hi,y)])
        }
      }
      prev=v
    }
  }
  return bounds
}

for(const art of [false,true]){
  for(const slot of [10,14,15]){
    const mesh=buildLink(slot,art)
    for(const pose of ['position','pose1','pose2']){
      const parts=surfaces(mesh.attributes,mesh.attributes[pose])
      const roots=parts.filter(p=>p.leaf).map(p=>p.rows[0])
      const stems=parts.filter(p=>!p.leaf && p.radius>.01).map(p=>p.rows)
      const label=[slot+10,art?'branches':'standard',pose].join(' ')
      if(slot===10){
        const trunk=stems[0]
        assert.equal(roots.length,art?3:1,label)
        for(const root of roots){
          assert(stems.some(s=>root.distanceTo(s.at(-1))<.001 && (s===trunk || onStem(s[0],trunk))),label)
        }
        if(art){
          const blades=parts.filter(p=>p.leaf).map(p=>outline(p,mesh.attributes.tissue,mesh.attributes[pose]))
          const main=blades.pop()
          for(const side of blades){
            let overlap=0
            for(const [x,[lo,hi]] of side){
              if(!main.has(x))continue
              const [bottom,top]=main.get(x)
              // Allow a quarter pixel at the tapered, antialiased tips.
              assert(Math.max(lo-top,bottom-hi)<=.25,label+' gap at x='+x)
              overlap++
            }
            assert(overlap>0,label+' missing overlap')
          }
        }
      }else if(slot===14){
        for(const side of [-1,1]){
          const group=roots.filter(p=>Math.sign(p.x)===side)
          assert.equal(group.length,art?4:3,label)
          assert(group.every(p=>p.distanceTo(group[0])<.001),label)
        }
      }else{
        assert.equal(roots.length,art?3:0,label)
        assert(stems.length>1,label)
        for(const root of [...roots,...stems.slice(1).map(s=>s[0])]){
          assert(onStem(root,stems[0]),label)
        }
      }
    }
    mesh.dispose()
  }
}
console.log('20 / 24 / 25 — 3D joints, both forms and all poses OK')
