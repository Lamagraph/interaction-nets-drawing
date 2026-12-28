import { useEffect, useState } from 'react';
import { type Edge, Handle, HandleProps, useNodeConnections, useReactFlow } from '@xyflow/react';

import { type Agent } from '@/nets';

export default (props: HandleProps): JSX.Element => {
  const { setEdges } = useReactFlow<Agent, Edge>();

  const connectionsS = useNodeConnections({
    handleType: props.type,
  });
  const connectionsT = useNodeConnections({
    handleType: 'target',
  });

  const [isNotConnectable, setIsNotConnectable] = useState(true);

  useEffect(() => {
    const idsEdge: string[] = [];
    connectionsS.forEach(ed => {
      if (ed.sourceHandle === props.id) idsEdge.push(ed.edgeId);
    });
    connectionsT.forEach(ed => {
      if (ed.targetHandle === `${props.id}t`) idsEdge.push(ed.edgeId);
    });

    setIsNotConnectable(idsEdge.length > 0);

    // A port may carry at most one edge. Keep the first edge seen for
    // this handle and drop any further ones. Self-loops
    // (source === target, e.g. n2/P1-n2/P2) are legitimate wires and
    // must not be treated as invalid here.
    const idsEdgeInvalid: string[] = [];
    const idsEdgeUnique = [...new Set(idsEdge)];
    if (idsEdgeUnique.length > 1) {
      const idEdgeValid = idsEdgeUnique[0];
      idsEdgeUnique.forEach(id => {
        if (id !== idEdgeValid) idsEdgeInvalid.push(id);
      });
    }

    setEdges(eds => eds.filter(e => !idsEdgeInvalid.includes(e.id)));
  }, [setEdges, connectionsS, connectionsT]);

  return (
    <>
      <Handle {...props} isConnectable={!isNotConnectable} />
      <Handle
        {...props}
        type="target"
        key={`${props.id}t`}
        id={`${props.id}t`}
        isConnectable={!isNotConnectable}
      />
    </>
  );
};
