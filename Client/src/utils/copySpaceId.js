export const copySpaceId = (spaceId) => {
  navigator.clipboard.writeText(spaceId);

  return {
    status: true,
    message: { title: "Invite ID copied", data: "Send it to anyone you want to code with." },
  };
};
