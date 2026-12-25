using System;
using System.IO;
using System.Linq;
using System.Threading;
using Steamworks;

// Only change the primary preview of Duplicant Studio. Never replace mod data or gallery entries.
static class WorkshopCover {
    static readonly PublishedFileId_t Item = new PublishedFileId_t(3862144480UL);
    static readonly AppId_t Game = new AppId_t(457140);
    static readonly AppId_t Uploader = new AppId_t(636750);

    static void Require(bool ok, string message) {
        if (!ok) throw new InvalidOperationException(message);
    }

    static T Wait<T>(SteamAPICall_t call) where T : struct {
        Require(call != SteamAPICall_t.Invalid, "Steam rejected the request.");
        T reply = default;
        bool done = false, error = false;
        using var callback = CallResult<T>.Create((result, failed) => {
            reply = result;
            error = failed;
            done = true;
        });
        callback.Set(call);
        var deadline = DateTime.UtcNow.AddSeconds(100);
        while (!done && DateTime.UtcNow < deadline) {
            SteamAPI.RunCallbacks();
            Thread.Sleep(60);
        }
        Require(done && !error, $"Steam timeout or I/O error in {typeof(T).Name}. Run a read-only check before retrying.");
        return reply;
    }

    static RemoteStorageGetPublishedFileDetailsResult_t Details() {
        var item = Wait<RemoteStorageGetPublishedFileDetailsResult_t>(SteamRemoteStorage.GetPublishedFileDetails(Item, 0));
        Require(item.m_eResult == EResult.k_EResultOK && item.m_nPublishedFileId == Item &&
            item.m_nCreatorAppID == Uploader && item.m_nConsumerAppID == Game &&
            item.m_ulSteamIDOwner == SteamUser.GetSteamID().m_SteamID &&
            !item.m_bBanned, $"Check Workshop item {Item} and the signed-in owner. {item.m_eResult}");
        return item;
    }

    static byte[] Preview(RemoteStorageGetPublishedFileDetailsResult_t item) {
        var handle = item.m_hPreviewFile;
        var result = Wait<RemoteStorageDownloadUGCResult_t>(SteamRemoteStorage.UGCDownload(handle, 0));
        int length = item.m_nPreviewFileSize;
        Require(result.m_eResult == EResult.k_EResultOK && result.m_nSizeInBytes == length && length > 0,
            "Unable to download the primary preview.");
        var data = new byte[length];
        Require(SteamRemoteStorage.UGCRead(handle, data, length, 0, EUGCReadAction.k_EUGCRead_Close) == length,
            "Incomplete preview download.");
        return data;
    }

    static int Main(string[] args) {
        if (args.Length != 2 || (args[1] != "check" && args[1] != "publish")) return 2;
        if (!SteamAPI.Init()) {
            Console.Error.WriteLine("Start Steam and sign in to the Workshop owner's account.");
            return 1;
        }
        try {
            Require(SteamUser.BLoggedOn() && SteamUtils.GetAppID() == Uploader, "Check Steam and the uploader App ID.");
            var before = Details();
            var old = Preview(before);
            var image = File.ReadAllBytes(args[0]);
            Console.WriteLine($"{before.m_rgchTitle} ({Item})   {old.Length} -> {image.Length} bytes");
            if (old.SequenceEqual(image)) {
                Console.WriteLine("This exact image is already the primary preview. No changes made.");
                return 0;
            }
            if (args[1] == "check") {
                Console.WriteLine("Ready. Preview differs. No changes made.");
                return 0;
            }
            File.WriteAllBytes("previous-cover.bin", old);
            Console.WriteLine($"Saved the previous cover to {Path.GetFullPath("previous-cover.bin")}");
            // ONI's uploader created a legacy item. Stage only the cover in its own cloud space.
            string digest = Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(image));
            var key = $"ds_{Item}_{digest.Substring(0, 16)}{Path.GetExtension(args[0]).ToLowerInvariant()}";
            if (!SteamRemoteStorage.FileExists(key))
                Require(SteamRemoteStorage.FileWrite(key, image, image.Length), "Preview staging failed.");
            var staged = new byte[image.Length];
            Require(SteamRemoteStorage.GetFileSize(key) == image.Length &&
                SteamRemoteStorage.FileRead(key, staged, staged.Length) == image.Length && staged.SequenceEqual(image),
                "Staged cover differs from the requested file.");
            var update = SteamRemoteStorage.CreatePublishedFileUpdateRequest(Item);
            Require(update != PublishedFileUpdateHandle_t.Invalid &&
                SteamRemoteStorage.UpdatePublishedFilePreviewFile(update, key), "Steam rejected the preview file.");
            var result = Wait<RemoteStorageUpdatePublishedFileResult_t>(SteamRemoteStorage.CommitPublishedFileUpdate(update));
            Console.WriteLine($"Steam result {result.m_eResult}, item {result.m_nPublishedFileId}");
            Require(result.m_eResult == EResult.k_EResultOK && result.m_nPublishedFileId == Item &&
                !result.m_bUserNeedsToAcceptWorkshopLegalAgreement,
                $"Preview submission unconfirmed. {result.m_eResult}, agreement required = {result.m_bUserNeedsToAcceptWorkshopLegalAgreement}");
            for (int i = 0; i < 8; i++) {
                Thread.Sleep(1500);
                var after = Details();
                Require(after.m_hFile == before.m_hFile && after.m_rgchTags == before.m_rgchTags &&
                    after.m_rgchDescription == before.m_rgchDescription && after.m_rgchTitle == before.m_rgchTitle &&
                    after.m_eVisibility == before.m_eVisibility, "Other item data changed. Inspect the Workshop item.");
                if (after.m_nPreviewFileSize == image.Length && Preview(after).SequenceEqual(image)) {
                    Console.WriteLine("Steam returned the uploaded image. Mod package unchanged.");
                    return 0;
                }
            }
            throw new Exception("Steam accepted the update. Run the check again to verify the new image after the cache refreshes.");
        } catch (Exception e) {
            Console.Error.WriteLine(e.Message);
            return 1;
        } finally {
            SteamAPI.Shutdown();
        }
    }
}
