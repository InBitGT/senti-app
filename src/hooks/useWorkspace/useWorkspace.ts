import {
  addMemberFn,
  createWorkspaceFn,
  myWorkspacesFn,
  removeMemberFn,
  transferOwnerFn,
  updateMemberRoleFn,
  workspaceMembersFn,
} from "@/src/service/workspace/workspace.services";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useWorkspace = () => {
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["workspaces"] });
    queryClient.invalidateQueries({ queryKey: ["workspace-members"] });
  };

  const workspaces = useQuery({
    queryKey: ["workspaces"],
    queryFn: myWorkspacesFn,
  });

  const members = useQuery({
    queryKey: ["workspace-members"],
    queryFn: workspaceMembersFn,
  });

  const create = useMutation({ mutationFn: createWorkspaceFn, onSuccess: refresh });
  const addMember = useMutation({ mutationFn: addMemberFn, onSuccess: refresh });
  const updateMemberRole = useMutation({ mutationFn: updateMemberRoleFn, onSuccess: refresh });
  const removeMember = useMutation({ mutationFn: removeMemberFn, onSuccess: refresh });
  const transferOwner = useMutation({ mutationFn: transferOwnerFn, onSuccess: refresh });

  return { workspaces, members, create, addMember, updateMemberRole, removeMember, transferOwner };
};
