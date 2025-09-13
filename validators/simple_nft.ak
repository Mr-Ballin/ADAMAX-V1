use aiken/collection/list
use aiken/crypto.{VerificationKeyHash}
use aiken/primitive/bytearray
use cardano/address.{Script}
use cardano/assets.{PolicyId}
use cardano/transaction.{InlineDatum, Input, OutputReference, Transaction}
use modules/types.{Cip68}
use modules/value

/// Simple NFT validator that mints NFTs with metadata
validator simple_nft {
  mint(_redeemer: Void, policy_id: PolicyId, tx: Transaction) {
    // must mint exactly 1 NFT token
    expect [nft_token] = tx.mint |> value.to_pairs(policy_id)

    // must mint 1 NFT token, labelled:000643b0 (NFT label)
    expect Pair(nft_token_name, 1) = nft_token
    expect #"000643b0" = nft_token_name |> bytearray.take(4)

    // must send NFT to script address with CIP-68 inline datum
    expect [nft_utxo] = tx.outputs |> transaction.find_script_outputs(policy_id)
    expect InlineDatum(metadata) = nft_utxo.datum
    expect _: Cip68 = metadata
    expect 1 = nft_utxo.value |> assets.quantity_of(policy_id, nft_token_name)

    True
  }

  spend(
    _datum: Option<Cip68>,
    _redeemer: Void,
    o_ref: OutputReference,
    tx: Transaction,
  ) {
    // must consume NFT to proof ownership
    expect Some(input) = tx.inputs |> transaction.find_input(o_ref)
    expect Script(policy_id) = input.output.address.payment_credential
    expect [Pair(nft_token_name, _)] =
      // extract the input NFT AssetName by self PolicyID
      input.output.value |> value.to_pairs(policy_id)
    // must resend NFT to update the metadatum
    expect [output] = tx.outputs |> transaction.find_script_outputs(policy_id)
    expect InlineDatum(metadata) = output.datum
    expect _: Cip68 = metadata
    expect [Pair(o_nft_token_name, _)] =
      // extract the output NFT AssetName by self PolicyID
      output.value |> value.to_pairs(policy_id)
    and {
      o_nft_token_name == nft_token_name,
      // ☝🏻must resend NFT with the same AssetName

      output.address == input.output.address,
      // ☝🏻prevent insufficient-staking-control vulnerability:
      // https://library.mlabs.city/common-plutus-security-vulnerabilities#11.insufficientstakingkeycontrol

      output.reference_script == input.output.reference_script,
    }
  }

  else(_) {
    fail
  }
}
